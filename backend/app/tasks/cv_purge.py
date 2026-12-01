import asyncio

from app.core.logging import structured_logger as logger
from app.tasks.celery_app import celery_app


async def _run() -> int:
    from app.db.session import async_session_maker
    from app.services.cvs.purge import purge_expired_jobs
    from app.services.storage import storage_service

    async with async_session_maker() as db:
        return await purge_expired_jobs(db, storage_service)


@celery_app.task(  # pyright: ignore[reportUnknownMemberType, reportUntypedFunctionDecorator]
    name="app.tasks.cv_purge.purge_deleted_cvs"
)
def purge_deleted_cvs() -> dict[str, int]:
    purged = asyncio.run(_run())
    logger.info("cv_purge_done", purged=purged)
    return {"purged": purged}
