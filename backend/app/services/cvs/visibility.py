from sqlalchemy import event
from sqlalchemy.orm import ORMExecuteState, Session, with_loader_criteria

from app.models.job import Job

HIDE_DELETED_JOBS = "hide_deleted_jobs"
INCLUDE_DELETED = "include_deleted_jobs"


def hide_deleted_jobs(session: Session) -> None:
    session.info[HIDE_DELETED_JOBS] = True


@event.listens_for(Session, "do_orm_execute")
def filter_deleted_jobs(state: ORMExecuteState) -> None:
    if (
        state.is_select
        and not state.is_column_load
        and state.session.info.get(HIDE_DELETED_JOBS)
        and not state.execution_options.get(INCLUDE_DELETED)
    ):
        state.statement = state.statement.options(
            with_loader_criteria(Job, Job.deleted_at.is_(None), include_aliases=True)
        )
