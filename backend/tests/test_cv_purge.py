import uuid
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.models.job import Job
from app.services.cvs.purge import purge_expired_jobs, purge_job

NOW = datetime(2026, 12, 1, 12, tzinfo=UTC)


def make_db(jobs):
    db = AsyncMock()
    db.add = MagicMock()
    result = MagicMock()
    result.scalars.return_value.all.return_value = jobs
    db.execute.return_value = result
    return db


def make_storage(ok=True):
    storage = MagicMock()
    storage.delete_file.return_value = ok
    return storage


def make_expired():
    return Job(
        id=uuid.uuid4(), file_id="cv/key.pdf", deleted_at=NOW - timedelta(days=31)
    )


@pytest.mark.asyncio
async def test_purge_removes_object_once_then_row():
    job = make_expired()
    db, storage = make_db([job]), make_storage()
    assert await purge_expired_jobs(db, storage, NOW) == 1
    storage.delete_file.assert_called_once_with("cv/key.pdf")
    db.delete.assert_awaited_once_with(job)
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_purge_clears_conversations_tied_to_the_job():
    job = make_expired()
    db = make_db([job])
    await purge_job(db, job, make_storage())
    statements = [str(call.args[0]) for call in db.execute.await_args_list]
    assert any("DELETE FROM conversations" in text for text in statements)


@pytest.mark.asyncio
async def test_storage_failure_keeps_row_and_logs(monkeypatch):
    from app.services.cvs import purge

    logged = MagicMock()
    monkeypatch.setattr(purge.logger, "error", logged)
    job = make_expired()
    db, storage = make_db([job]), make_storage(ok=False)
    assert await purge_expired_jobs(db, storage, NOW) == 0
    db.delete.assert_not_awaited()
    db.commit.assert_not_awaited()
    assert logged.call_args.args[0] == "cv_purge_storage_failed"


@pytest.mark.asyncio
async def test_one_failure_does_not_block_the_rest():
    first, second = make_expired(), make_expired()
    storage = MagicMock()
    storage.delete_file.side_effect = [False, True]
    db = make_db([first, second])
    assert await purge_expired_jobs(db, storage, NOW) == 1
    db.delete.assert_awaited_once_with(second)


@pytest.mark.asyncio
async def test_nothing_expired_touches_nothing():
    db, storage = make_db([]), make_storage()
    assert await purge_expired_jobs(db, storage, NOW) == 0
    storage.delete_file.assert_not_called()


@pytest.mark.asyncio
async def test_query_selects_only_rows_past_retention():
    db = make_db([])
    await purge_expired_jobs(db, make_storage(), NOW)
    compiled = db.execute.await_args.args[0].compile()
    assert "deleted_at IS NOT NULL" in str(compiled)
    assert NOW - timedelta(days=30) in compiled.params.values()


def test_purge_is_scheduled_daily_and_registered():
    from app.tasks.celery_app import celery_app

    entry = celery_app.conf.beat_schedule["purge-deleted-cvs"]
    assert entry["task"] == "app.tasks.cv_purge.purge_deleted_cvs"
    assert "app.tasks.cv_purge" in celery_app.conf.include
