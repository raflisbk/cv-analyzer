from unittest.mock import AsyncMock, patch

from app.tasks.scoring import score_cv_task
from tests.pipeline_fakes import SCORES, EventRecorder, make_job, session_maker_for


def _run_scoring(job, recorder, scorer):
    with (
        patch("app.tasks.scoring.async_session_maker", session_maker_for(job)),
        patch("app.tasks.scoring.score_cv", scorer),
        patch("app.tasks.document_processing.redis_client", recorder.redis()),
        patch("app.tasks.scoring.mark_job_failed", AsyncMock()) as mark_failed,
    ):
        outcome = score_cv_task.run("job-1")
    return outcome, mark_failed


def test_scoring_saves_scores_but_does_not_publish_scores_ready():
    recorder = EventRecorder()
    job = make_job()
    _run_scoring(job, recorder, lambda *a, **k: dict(SCORES))
    assert recorder.stages() == ["scoring"]
    assert job.scores["overall"] == 72.4


def test_cached_scorer_result_is_saved_without_scores_ready():
    recorder = EventRecorder()
    job = make_job()
    _run_scoring(job, recorder, lambda *a, **k: {**SCORES, "from_cache": True})
    assert "scores_ready" not in recorder.stages()
    assert job.scores["from_cache"] is True


def test_scorer_failure_reports_failure_and_marks_the_job():
    recorder = EventRecorder()

    def broken(*args, **kwargs):
        raise RuntimeError("llm down")

    outcome, mark_failed = _run_scoring(make_job(), recorder, broken)
    assert recorder.stages()[-1] == "failed"
    assert "llm down" in outcome["error"]
    mark_failed.assert_awaited_once()


def test_missing_cv_text_reports_failure():
    recorder = EventRecorder()
    _run_scoring(make_job(result=None), recorder, lambda *a, **k: dict(SCORES))
    assert recorder.stages()[-1] == "failed"
