from unittest.mock import AsyncMock, MagicMock, patch

from app.services.rag.ingestor import ingest_cv_for_user

CHUNKS = ["a", "b", "c", "d", "e", "f"]


def _session() -> MagicMock:
    session = MagicMock()
    existing = MagicMock()
    existing.fetchall.return_value = []
    session.execute = AsyncMock(return_value=existing)
    return session


async def _ingest(embed, calls: list, session=None) -> int:
    with (
        patch("app.services.rag.ingestor.chunk_text", return_value=CHUNKS),
        patch("app.services.rag.ingestor.get_rag_embeddings_batch", side_effect=embed),
    ):
        return await ingest_cv_for_user(
            "cv",
            "job-1",
            "user-1",
            session or _session(),
            lambda d, t: calls.append((d, t)),
        )


async def test_progress_callback_reports_real_counts_per_batch():
    calls: list[tuple[int, int]] = []
    saved = await _ingest(lambda batch: [[0.1]] * len(batch), calls)
    assert saved == 6
    assert calls == [(0, 6), (4, 6), (6, 6)]


async def test_progress_callback_still_advances_when_a_batch_fails():
    calls: list[tuple[int, int]] = []

    def embed(batch):
        if "a" in batch:
            raise RuntimeError("embedding failed")
        return [[0.1]] * len(batch)

    saved = await _ingest(embed, calls)
    assert saved == 2
    assert calls[-1] == (6, 6)


async def test_stored_vectors_match_the_sequential_per_chunk_embedding():
    session = _session()
    await _ingest(lambda batch: [[ord(text)] for text in batch], [], session)
    stored = [call.args[0] for call in session.add.call_args_list]
    assert [chunk.content for chunk in stored] == CHUNKS
    assert [list(chunk.embedding) for chunk in stored] == [[ord(c)] for c in CHUNKS]
    assert {chunk.source for chunk in stored} == {"job:job-1"}


async def test_ingest_without_callback_still_works():
    with (
        patch("app.services.rag.ingestor.chunk_text", return_value=CHUNKS),
        patch(
            "app.services.rag.ingestor.get_rag_embeddings_batch",
            side_effect=lambda batch: [[0.1]] * len(batch),
        ),
    ):
        assert await ingest_cv_for_user("cv", "job-1", "user-1", _session()) == 6
