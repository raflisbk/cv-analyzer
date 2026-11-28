import asyncio

import pytest

from app.services.rag.overlap import run_overlapped


async def test_both_results_are_returned_and_work_runs_concurrently():
    events: list[str] = []

    async def foreground():
        events.append("fg_start")
        await asyncio.sleep(0.05)
        events.append("fg_end")
        return "fg"

    async def background():
        events.append("bg_start")
        await asyncio.sleep(0.05)
        events.append("bg_end")
        return "bg"

    loop = asyncio.get_running_loop()
    started = loop.time()
    assert await run_overlapped(foreground(), background()) == ("fg", "bg")
    assert loop.time() - started < 0.09
    assert events.index("bg_start") < events.index("fg_end")


async def test_join_waits_for_the_slower_background():
    done = asyncio.Event()

    async def background():
        await asyncio.sleep(0.05)
        done.set()

    await run_overlapped(asyncio.sleep(0), background())
    assert done.is_set()


async def test_background_exception_propagates():
    async def background():
        raise ValueError("llm down")

    with pytest.raises(ValueError, match="llm down"):
        await run_overlapped(asyncio.sleep(0), background())


async def test_foreground_exception_cancels_background_and_propagates():
    cancelled = asyncio.Event()

    async def foreground():
        await asyncio.sleep(0)
        raise RuntimeError("ingest")

    async def background():
        try:
            await asyncio.sleep(1)
        except asyncio.CancelledError:
            cancelled.set()
            raise

    with pytest.raises(RuntimeError, match="ingest"):
        await run_overlapped(foreground(), background())
    assert cancelled.is_set()
