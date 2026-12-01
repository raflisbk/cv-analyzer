from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import get_settings
from app.services.cvs.visibility import hide_deleted_jobs

settings = get_settings()

engine = create_async_engine(
    settings.database_url, echo=False, pool_pre_ping=True, pool_size=10, max_overflow=20
)

async_session_maker = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)


async def get_db():
    async with async_session_maker() as session:
        hide_deleted_jobs(session.sync_session)
        try:
            yield session
        finally:
            await session.close()
