from unittest.mock import AsyncMock, MagicMock, patch

from app.services.memory.indexer import index_cv_sections

SECTIONS = [
    {"type": "experience", "text": "Built services."},
    {"type": "skills", "content": "  Python, SQL  "},
    {"type": "empty", "text": "   "},
]


def _session() -> MagicMock:
    session = MagicMock()
    session.commit = AsyncMock()
    return session


async def test_sections_are_embedded_in_one_batch_and_stored_in_order():
    session = _session()
    with patch(
        "app.services.memory.indexer.get_rag_embeddings_batch",
        side_effect=lambda texts: [[float(len(t))] for t in texts],
    ) as batch:
        await index_cv_sections("job-1", "user-1", SECTIONS, session)
    batch.assert_called_once_with(["Built services.", "Python, SQL"])
    stored = [call.args[0] for call in session.add.call_args_list]
    assert [c.content for c in stored] == ["Built services.", "Python, SQL"]
    assert [c.extra for c in stored] == [
        {"section_type": "experience"},
        {"section_type": "skills"},
    ]
    assert [list(c.embedding) for c in stored] == [[15.0], [11.0]]
    session.commit.assert_awaited_once()


async def test_embedding_failure_is_swallowed_and_nothing_is_committed():
    session = _session()
    with patch(
        "app.services.memory.indexer.get_rag_embeddings_batch",
        side_effect=RuntimeError("down"),
    ):
        await index_cv_sections("job-1", "user-1", SECTIONS, session)
    session.add.assert_not_called()
    session.commit.assert_not_awaited()
