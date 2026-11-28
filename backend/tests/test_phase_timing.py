import pytest
from loguru import logger

from app.services.rag.phase_timing import phase_timer


def test_phase_timer_logs_seconds_for_the_phase():
    records: list[dict] = []
    sink = logger.add(lambda message: records.append(message.record), level="INFO")
    try:
        with phase_timer("llm_suggestions", "job-1"):
            pass
    finally:
        logger.remove(sink)
    (record,) = [r for r in records if r["message"] == "phase_timing"]
    assert record["extra"]["phase"] == "llm_suggestions"
    assert record["extra"]["job_id"] == "job-1"
    assert record["extra"]["seconds"] >= 0


def test_phase_timer_logs_even_when_the_phase_raises():
    records: list[dict] = []
    sink = logger.add(lambda message: records.append(message.record), level="INFO")
    try:
        with pytest.raises(RuntimeError), phase_timer("persist_results", "job-1"):
            raise RuntimeError("boom")
    finally:
        logger.remove(sink)
    assert [r["extra"]["phase"] for r in records] == ["persist_results"]


def test_phase_timer_works_when_logging_is_disabled():
    logger.disable("app")
    try:
        with phase_timer("rag_retrieval", "job-1"):
            value = 1 + 1
    finally:
        logger.enable("app")
    assert value == 2
