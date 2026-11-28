import asyncio
from collections.abc import Callable

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.logging import structured_logger as logger
from app.models.knowledge_chunk import KnowledgeChunk
from app.services.rag.chunker import chunk_text
from app.services.rag.embeddings import get_rag_embeddings_batch

INGEST_BATCH_SIZE = 4


async def _embed_batch(batch: list[str], job_id: str) -> list[list[float]]:
    try:
        return await asyncio.to_thread(get_rag_embeddings_batch, batch)
    except Exception as e:
        logger.warning(
            "ingestor_batch_failed", job_id=job_id, size=len(batch), error=str(e)
        )
        return []


async def ingest_cv_for_user(
    cv_text: str,
    job_id: str,
    user_id: str,
    session: AsyncSession,
    on_progress: Callable[[int, int], None] | None = None,
) -> int:
    """
    Chunk and embed CV text, store in knowledge_chunks with user_id.
    Idempotent — deletes existing chunks for this job_id before re-inserting.
    Returns number of chunks saved.
    """
    source = f"job:{job_id}"

    existing = await session.execute(
        select(KnowledgeChunk.id).where(KnowledgeChunk.source == source)
    )
    if existing.fetchall():
        await session.execute(
            delete(KnowledgeChunk).where(KnowledgeChunk.source == source)
        )
        logger.debug("ingestor_replaced_existing", job_id=job_id)

    chunks = chunk_text(cv_text)
    if not chunks:
        logger.warning("ingestor_no_chunks", job_id=job_id)
        return 0

    saved = 0
    total = len(chunks)
    if on_progress:
        on_progress(0, total)
    for start in range(0, total, INGEST_BATCH_SIZE):
        batch = chunks[start : start + INGEST_BATCH_SIZE]
        for chunk, embedding in zip(
            batch, await _embed_batch(batch, job_id), strict=False
        ):
            session.add(
                KnowledgeChunk(
                    content=chunk,
                    source=source,
                    section_type=None,
                    embedding=embedding,
                    user_id=user_id,
                )
            )
            saved += 1
        if on_progress:
            on_progress(start + len(batch), total)

    logger.info("ingestor_done", job_id=job_id, user_id=user_id, chunks=saved)
    return saved
