import time
from collections.abc import Iterator
from contextlib import contextmanager

from app.core.logging import structured_logger as logger


@contextmanager
def phase_timer(phase: str, job_id: str) -> Iterator[None]:
    started = time.perf_counter()
    try:
        yield
    finally:
        logger.info(
            "phase_timing",
            phase=phase,
            job_id=job_id,
            seconds=round(time.perf_counter() - started, 3),
        )
