from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest

from app.services.rag.embeddings import get_rag_embeddings_batch
from app.services.scoring import embeddings


def _fake_client(fail_first: int = 0):
    state = {"calls": [], "failures": fail_first}

    def create(input, model):
        state["calls"].append(list(input))
        if state["failures"]:
            state["failures"] -= 1
            raise RuntimeError("boom")
        data = [
            SimpleNamespace(index=i, embedding=[float(len(t))])
            for i, t in enumerate(input)
        ]
        return SimpleNamespace(data=list(reversed(data)))

    client = MagicMock()
    client.embeddings.create.side_effect = create
    return client, state


def _patched(client):
    return patch.object(embeddings, "_get_client", return_value=client)


def test_batches_are_split_at_sixteen_and_order_is_preserved():
    client, state = _fake_client()
    texts = ["x" * n for n in range(1, 38)]
    with _patched(client):
        vectors = embeddings.get_embeddings_batch(texts)
    assert [len(call) for call in state["calls"]] == [16, 16, 5]
    assert vectors == [[float(n)] for n in range(1, 38)]


def test_failed_batch_is_retried_once():
    client, state = _fake_client(fail_first=1)
    with _patched(client):
        vectors = embeddings.get_embeddings_batch(["a", "bb"])
    assert vectors == [[1.0], [2.0]]
    assert len(state["calls"]) == 2


def test_batch_failing_twice_raises():
    client, _ = _fake_client(fail_first=2)
    with _patched(client), pytest.raises(RuntimeError):
        embeddings.get_embeddings_batch(["a"])


def test_empty_input_makes_no_request():
    client, state = _fake_client()
    with _patched(client):
        assert embeddings.get_embeddings_batch([]) == []
    assert state["calls"] == []


def test_batch_matches_single_text_embeddings():
    client, _ = _fake_client()
    texts = ["alpha", "be", "gamma ray"]
    with _patched(client):
        batched = embeddings.get_embeddings_batch(texts)
        single = [embeddings.get_embedding(text) for text in texts]
    assert batched == single


def test_rag_batch_truncates_each_text_like_the_single_call():
    with patch(
        "app.services.rag.embeddings.get_embeddings_batch", return_value=[]
    ) as batch:
        get_rag_embeddings_batch(["y" * 25000, "short"])
    assert batch.call_args.args[0] == ["y" * 20000, "short"]
