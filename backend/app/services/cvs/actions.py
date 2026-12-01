from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.job import Job
from app.models.user import User
from app.services.cvs.lookup import CvNotFoundError, find_cv
from app.services.cvs.names import with_original_extension
from app.services.cvs.retention import is_restorable
from app.services.cvs.chain import version_chain_of


async def rename_cv(db: AsyncSession, user: User, job_id: UUID, name: str) -> Job:
    job, _ = await find_cv(db, user, job_id, deleted=False)
    metadata = dict(job.file_metadata or {})
    current = metadata.get("filename")
    metadata["filename"] = with_original_extension(
        name, current if isinstance(current, str) else ""
    )
    job.file_metadata = metadata
    await db.commit()
    await db.refresh(job)
    return job


async def delete_cv(db: AsyncSession, user: User, job_id: UUID) -> datetime:
    job, jobs = await find_cv(db, user, job_id, deleted=False)
    deleted_at = datetime.now(UTC)
    for member in version_chain_of(job, jobs):
        member.deleted_at = member.deleted_at or deleted_at
    await db.commit()
    return deleted_at


async def restore_cv(db: AsyncSession, user: User, job_id: UUID) -> Job:
    job, jobs = await find_cv(db, user, job_id, deleted=True)
    if job.deleted_at is None or not is_restorable(job.deleted_at):
        raise CvNotFoundError
    stamp = job.deleted_at
    for member in version_chain_of(job, jobs):
        if member.deleted_at == stamp:
            member.deleted_at = None
    await db.commit()
    await db.refresh(job)
    return job
