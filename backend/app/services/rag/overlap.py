import asyncio
from collections.abc import Awaitable


async def run_overlapped[T, U](
    foreground: Awaitable[T], background: Awaitable[U]
) -> tuple[T, U]:
    task = asyncio.ensure_future(background)
    try:
        front = await foreground
    except BaseException:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)
        raise
    return front, await task
