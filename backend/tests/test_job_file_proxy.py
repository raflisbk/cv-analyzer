import asyncio
import itertools
import time
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

from app.api.v1.endpoints.jobs import proxy_job_file


def build_session(job: SimpleNamespace) -> AsyncMock:
    result = MagicMock()
    result.scalar_one_or_none.return_value = job
    session = AsyncMock()
    session.execute.return_value = result
    return session


def test_proxy_job_file_keeps_event_loop_responsive() -> None:
    job = SimpleNamespace(id="job-1", file_id="file-1", user_id=None)
    ticks: list[float] = []

    async def heartbeat() -> None:
        for _ in range(30):
            ticks.append(time.monotonic())
            await asyncio.sleep(0.02)

    def slow_get_file(_file_id: str) -> bytes:
        time.sleep(0.3)
        return b"%PDF"

    async def scenario() -> None:
        with (
            patch("app.api.v1.endpoints.jobs.storage_service") as storage,
            patch("app.api.v1.endpoints.jobs.check_job_access"),
        ):
            storage.get_file.side_effect = slow_get_file
            beat = asyncio.create_task(heartbeat())
            await asyncio.sleep(0.05)
            await proxy_job_file("job-1", build_session(job), None)
            await beat

    asyncio.run(scenario())
    gaps = [b - a for a, b in itertools.pairwise(ticks)]
    assert max(gaps) < 0.15
