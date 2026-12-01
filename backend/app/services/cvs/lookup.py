from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.job import Job
from app.models.user import User
from app.services.cvs.visibility import INCLUDE_DELETED


class CvNotFoundError(Exception):
    pass


async def owner_jobs_with_deleted(db: AsyncSession, user: User) -> dict[UUID, Job]:
    result = await db.execute(
        select(Job)
        .where(Job.user_id == user.id)
        .execution_options(**{INCLUDE_DELETED: True})
    )
    return {job.id: job for job in result.scalars().all() if job.user_id == user.id}


async def find_cv(
    db: AsyncSession, user: User, job_id: UUID, *, deleted: bool
) -> tuple[Job, dict[UUID, Job]]:
    jobs = await owner_jobs_with_deleted(db, user)
    job = jobs.get(job_id)
    if job is None or (job.deleted_at is not None) != deleted:
        raise CvNotFoundError
    return job, jobs
