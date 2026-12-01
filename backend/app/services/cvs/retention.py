from datetime import UTC, datetime, timedelta

RETENTION = timedelta(days=30)


def purge_cutoff(now: datetime | None = None) -> datetime:
    return (now or datetime.now(UTC)) - RETENTION


def is_restorable(deleted_at: datetime, now: datetime | None = None) -> bool:
    return deleted_at >= purge_cutoff(now)
