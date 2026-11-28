from unittest.mock import AsyncMock, patch

import pytest

from app.tasks.grammar_check import grammar_check_task
from tests.pipeline_fakes import SCORES, EventRecorder, make_job, session_maker_for

EXPECTED = {0: (75, 72), 6: (72, 71), 11: (70, 71), 21: (68, 70), 31: (65, 69)}


def _run_grammar(job, recorder, issues):
    with (
        patch("app.tasks.grammar_check.async_session_maker", session_maker_for(job)),
        patch("app.tasks.grammar_check.check_grammar", lambda text: issues),
        patch("app.tasks.document_processing.redis_client", recorder.redis()),
        patch("app.tasks.grammar_check.mark_job_failed", AsyncMock()),
    ):
        return grammar_check_task.run("job-1")


def _ready(recorder):
    return [event for event in recorder.events if event["stage"] == "scores_ready"]


@pytest.mark.parametrize("count", sorted(EXPECTED))
def test_published_scores_equal_the_adjusted_scores_saved_on_the_job(count):
    recorder = EventRecorder()
    job = make_job(scores=dict(SCORES))
    _run_grammar(job, recorder, ["issue"] * count)
    (event,) = _ready(recorder)
    clarity, overall = EXPECTED[count]
    assert (event["scores"]["clarity"], event["scores"]["overall"]) == (
        clarity,
        overall,
    )
    assert event["scores"]["clarity"] == job.scores["clarity"]
    assert event["scores"]["overall"] == int(job.scores["overall"])
    assert job.grammar_issues == ["issue"] * count


def test_scores_ready_follows_grammar_check_with_increasing_percentage():
    recorder = EventRecorder()
    _run_grammar(make_job(scores=dict(SCORES)), recorder, [])
    assert recorder.stages() == ["grammar_check", "scores_ready"]
    percentages = [event["percentage"] for event in recorder.events]
    assert percentages == sorted(set(percentages))
    assert recorder.events[-1]["step"] == 3


def test_no_scores_on_the_job_means_no_scores_ready():
    recorder = EventRecorder()
    _run_grammar(make_job(scores=None), recorder, ["issue"] * 12)
    assert _ready(recorder) == []


def test_grammar_failure_publishes_no_scores_ready():
    recorder = EventRecorder()

    def broken(text):
        raise RuntimeError("grammar down")

    job = make_job(scores=dict(SCORES))
    with (
        patch("app.tasks.grammar_check.async_session_maker", session_maker_for(job)),
        patch("app.tasks.grammar_check.check_grammar", broken),
        patch("app.tasks.document_processing.redis_client", recorder.redis()),
        patch("app.tasks.grammar_check.mark_job_failed", AsyncMock()),
    ):
        outcome = grammar_check_task.run("job-1")
    assert _ready(recorder) == []
    assert recorder.stages()[-1] == "failed"
    assert "grammar down" in outcome["error"]
