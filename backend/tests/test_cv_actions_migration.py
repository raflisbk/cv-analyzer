import importlib.util
from pathlib import Path
from unittest.mock import patch

PATH = (
    Path(__file__).resolve().parents[1]
    / "alembic/versions/20261201_0001_add_jobs_deleted_at.py"
)


def load():
    spec = importlib.util.spec_from_file_location("jobs_deleted_at_migration", PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_upgrade_adds_nullable_timestamptz_and_index():
    module = load()
    with patch.object(module, "op") as op:
        module.upgrade()
    column = op.add_column.call_args.args[1]
    assert (column.name, column.nullable, column.type.timezone) == (
        "deleted_at",
        True,
        True,
    )
    assert op.create_index.call_args.args[2] == ["user_id", "deleted_at"]


def test_downgrade_reverses_upgrade():
    module = load()
    with patch.object(module, "op") as op:
        module.downgrade()
    op.drop_index.assert_called_once()
    assert op.drop_column.call_args.args == ("jobs", "deleted_at")


def test_migration_chains_after_conversation_soft_delete():
    assert load().down_revision == "20261128_0001"


def test_model_declares_the_same_index():
    from app.models.job import Job

    assert "ix_jobs_user_id_deleted_at" in {i.name for i in Job.__table__.indexes}
