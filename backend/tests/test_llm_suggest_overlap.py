import asyncio
import time
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

from app.models.job import JobStatus
from tests.pipeline_fakes import EventRecorder, make_job, session_maker_for

CARDS = [SimpleNamespace(model_dump=lambda: {"section": "summary", "suggestions": []})]
SLOW_SECONDS = 0.15


def _run(recorder, job, ingest, generate=None):
    from app.tasks.llm_suggest import llm_suggest_task

    cache = MagicMock()
    cache.get.return_value = None
    suggestions = {"raw_json": "{}", "prompt_tokens": 1, "completion_tokens": 1}
    sections_indexer = AsyncMock()
    with (
        patch("app.tasks.document_processing.redis_client", recorder.redis()),
        patch("app.tasks.llm_suggest.async_session_maker", session_maker_for(job)),
        patch("app.tasks.llm_suggest._get_redis_client", return_value=cache),
        patch("app.tasks.llm_suggest.ingest_cv_for_user", ingest),
        patch(
            "app.tasks.llm_suggest._llm_service.generate_suggestions",
            generate or MagicMock(return_value=suggestions),
        ),
        patch(
            "app.tasks.llm_suggest.parse_suggestions",
            return_value=SimpleNamespace(suggestions=CARDS),
        ),
        patch("app.tasks.llm_suggest.get_rag_embedding", return_value=[0.0]),
        patch(
            "app.tasks.llm_suggest.retrieve_relevant_chunks",
            AsyncMock(return_value=[]),
        ),
        patch("app.tasks.llm_suggest.index_cv_sections", sections_indexer),
        patch("app.tasks.llm_suggest.index_analysis_summary", AsyncMock()),
        patch("app.tasks.llm_suggest.build_cv_document", return_value={}),
    ):
        started = time.monotonic()
        llm_suggest_task.run("job-1")
    return time.monotonic() - started, sections_indexer


def _slow_ingest(report_counts=((0, 4), (4, 4))):
    async def ingest(cv_text, job_id, user_id, session, on_progress):
        for done, total in report_counts:
            on_progress(done, total)
        await asyncio.sleep(SLOW_SECONDS)
        return total

    return ingest


def _slow_generate():
    def generate(**kwargs):
        time.sleep(SLOW_SECONDS)
        return {"raw_json": "{}", "prompt_tokens": 1, "completion_tokens": 1}

    return generate


def test_ingest_and_generation_overlap_without_changing_the_result():
    recorder = EventRecorder()
    job = make_job(user_id="user-1")
    elapsed, _ = _run(recorder, job, _slow_ingest(), _slow_generate())
    assert elapsed < 2 * SLOW_SECONDS
    assert job.status == JobStatus.COMPLETE
    assert job.suggestions == [{"section": "summary", "suggestions": []}]
    assert job.llm_tokens_used == 2


def test_progress_stays_monotonic_and_indexing_precedes_generating():
    recorder = EventRecorder()
    _run(recorder, make_job(user_id="user-1"), _slow_ingest(), _slow_generate())
    stages = recorder.stages()
    percentages = [event["percentage"] for event in recorder.events]
    assert percentages == sorted(percentages)
    assert stages.index("indexing_cv") < stages.index("generating_suggestions")
    assert stages.count("generating_suggestions") == 1
    assert stages[-1] == "complete"


def test_ingest_failure_does_not_fail_the_analysis():
    recorder = EventRecorder()
    job = make_job(user_id="user-1")
    _run(recorder, job, AsyncMock(side_effect=RuntimeError("embed down")))
    assert job.status == JobStatus.COMPLETE
    assert job.suggestions is not None
    assert "generating_suggestions" in recorder.stages()


def test_generation_failure_still_completes_after_ingest():
    recorder = EventRecorder()
    job = make_job(user_id="user-1")
    _run(
        recorder,
        job,
        _slow_ingest(),
        MagicMock(side_effect=RuntimeError("llm down")),
    )
    assert job.status == JobStatus.COMPLETE
    assert job.suggestions is None


def test_sections_are_indexed_once_even_without_a_user():
    recorder = EventRecorder()
    _, indexer = _run(recorder, make_job(user_id=None), AsyncMock())
    indexer.assert_awaited_once()
    assert "indexing_cv" not in recorder.stages()
