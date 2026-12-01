from datetime import datetime

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.logging import structured_logger as logger
from app.models.conversation import Conversation
from app.models.job import Job
from app.services.cvs.retention import purge_cutoff
from app.services.storage import StorageService


async def expired_jobs(db: AsyncSession, now: datetime | None = None) -> list[Job]:
    result = await db.execute(
        select(Job).where(
            Job.deleted_at.is_not(None), Job.deleted_at < purge_cutoff(now)
        )
    )
    return list(result.scalars().all())


async def purge_job(db: AsyncSession, job: Job, storage: StorageService) -> bool:
    if not storage.delete_file(job.file_id):
        logger.error("cv_purge_storage_failed", job_id=str(job.id), file_id=job.file_id)
        return False
    await db.execute(delete(Conversation).where(Conversation.job_id == job.id))
    await db.delete(job)
    await db.commit()
    return True


async def purge_expired_jobs(
    db: AsyncSession, storage: StorageService, now: datetime | None = None
) -> int:
    purged = 0
    for job in await expired_jobs(db, now):
        purged += await purge_job(db, job, storage)
    return purged
