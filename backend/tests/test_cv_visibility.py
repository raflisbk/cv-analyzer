import uuid
from unittest.mock import AsyncMock, MagicMock

import pytest
from sqlalchemy import select
from sqlalchemy.dialects import postgresql

from app.models.job import Job
from app.services.cvs.visibility import (
    HIDE_DELETED_JOBS,
    INCLUDE_DELETED,
    filter_deleted_jobs,
    hide_deleted_jobs,
)

FILTER_SQL = "jobs.deleted_at IS NULL"


def run_filter(*, hide, include=False, is_select=True, column_load=False):
    state = MagicMock()
    state.statement = select(Job).where(Job.id == uuid.uuid4())
    state.is_select = is_select
    state.is_column_load = column_load
    state.session.info = {HIDE_DELETED_JOBS: True} if hide else {}
    state.execution_options = {INCLUDE_DELETED: True} if include else {}
    filter_deleted_jobs(state)
    return str(state.statement.compile(dialect=postgresql.dialect()))


def test_flagged_session_hides_deleted_jobs():
    assert FILTER_SQL in run_filter(hide=True)


def test_background_session_still_sees_deleted_jobs():
    assert FILTER_SQL not in run_filter(hide=False)


def test_include_deleted_option_bypasses_the_filter():
    assert FILTER_SQL not in run_filter(hide=True, include=True)


@pytest.mark.parametrize("flags", [{"is_select": False}, {"column_load": True}])
def test_non_select_and_refresh_loads_are_untouched(flags):
    assert FILTER_SQL not in run_filter(hide=True, **flags)


def test_filter_applies_to_column_selects():
    state = MagicMock()
    state.statement = select(Job.status).where(Job.id == uuid.uuid4())
    state.is_select = True
    state.is_column_load = False
    state.session.info = {HIDE_DELETED_JOBS: True}
    state.execution_options = {}
    filter_deleted_jobs(state)
    assert FILTER_SQL in str(state.statement.compile(dialect=postgresql.dialect()))


def test_hide_deleted_jobs_flags_the_session():
    session = MagicMock()
    session.info = {}
    hide_deleted_jobs(session)
    assert session.info[HIDE_DELETED_JOBS] is True


@pytest.mark.asyncio
async def test_api_sessions_are_flagged_and_task_sessions_are_not():
    from app.db.session import async_session_maker, get_db

    generator = get_db()
    api_session = await generator.__anext__()
    assert api_session.sync_session.info.get(HIDE_DELETED_JOBS) is True
    await generator.aclose()
    async with async_session_maker() as task_session:
        assert HIDE_DELETED_JOBS not in task_session.sync_session.info


@pytest.mark.asyncio
async def test_conversation_list_drops_chats_of_deleted_cvs():
    from app.services.chat_stream.store import list_conversations

    db = MagicMock()
    result = MagicMock()
    result.all.return_value = []
    db.execute = AsyncMock(return_value=result)
    await list_conversations(db, uuid.uuid4())
    sql = str(db.execute.await_args.args[0].compile(dialect=postgresql.dialect()))
    assert "jobs.id IS NOT NULL" in sql
