from datetime import UTC, datetime, timedelta

from app.services.cvs.retention import is_restorable

NOW = datetime(2026, 12, 1, tzinfo=UTC)


def test_restorable_inside_window():
    assert is_restorable(NOW - timedelta(days=29, hours=23), NOW)


def test_not_restorable_after_window():
    assert not is_restorable(NOW - timedelta(days=30, seconds=1), NOW)
