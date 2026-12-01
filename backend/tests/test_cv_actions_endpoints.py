import uuid
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import require_user
from app.db.session import get_db
from app.main import app
from tests.test_app_lists_endpoints import make_job


@pytest.fixture
def api():
    original = dict(app.dependency_overrides)
    owner = uuid.uuid4()
    jobs = []
    session = AsyncMock()
    result = MagicMock()
    result.scalars.return_value.all.side_effect = lambda: jobs
    session.execute.return_value = result

    async def db_override():
        yield session

    app.dependency_overrides[get_db] = db_override
    app.dependency_overrides[require_user] = lambda: SimpleNamespace(id=owner)
    yield TestClient(app), owner, jobs, session
    app.dependency_overrides.clear()
    app.dependency_overrides.update(original)


def url(job, suffix=""):
    return f"/api/v1/cvs/{job.id}{suffix}"


def test_rename_returns_summary_with_new_name(api):
    client, owner, jobs, session = api
    job = make_job(owner)
    jobs.append(job)
    response = client.patch(url(job), json={"fileName": "  Senior CV  "})
    assert response.status_code == 200
    assert response.json()["data"]["fileName"] == "Senior CV.pdf"
    assert job.file_metadata["filename"] == "Senior CV.pdf"
    session.commit.assert_awaited_once()


@pytest.mark.parametrize("name", ["", "a/b", "a\\b", "x" * 121, "bad\x07"])
def test_rename_rejects_invalid_names(api, name):
    client, owner, jobs, _ = api
    job = make_job(owner)
    jobs.append(job)
    assert client.patch(url(job), json={"fileName": name}).status_code == 422
    assert job.file_metadata["filename"] == "resume.pdf"


def test_rename_other_users_job_is_404(api):
    client, _, jobs, session = api
    job = make_job(uuid.uuid4())
    jobs.append(job)
    assert client.patch(url(job), json={"fileName": "x.pdf"}).status_code == 404
    assert job.file_metadata["filename"] == "resume.pdf"
    session.commit.assert_not_awaited()


def test_rename_deleted_job_is_404(api):
    client, owner, jobs, _ = api
    job = make_job(owner)
    job.deleted_at = datetime.now(UTC)
    jobs.append(job)
    assert client.patch(url(job), json={"fileName": "x.pdf"}).status_code == 404


def test_delete_soft_deletes_and_returns_stamp(api):
    client, owner, jobs, _ = api
    job = make_job(owner)
    jobs.append(job)
    response = client.delete(url(job))
    assert response.status_code == 200
    assert response.json()["data"]["jobId"] == str(job.id)
    assert job.deleted_at is not None
    assert response.json()["data"]["deletedAt"] == job.deleted_at.isoformat()


def test_delete_marks_the_whole_version_chain(api):
    client, owner, jobs, _ = api
    first = make_job(owner)
    second = make_job(owner, parent=first.id)
    first.created_at = datetime(2026, 11, 1, tzinfo=UTC)
    second.created_at = datetime(2026, 11, 2, tzinfo=UTC)
    jobs.extend([first, second])
    client.delete(url(second))
    assert first.deleted_at == second.deleted_at is not None


def test_delete_twice_or_foreign_is_404(api):
    client, owner, jobs, _ = api
    mine, foreign = make_job(owner), make_job(uuid.uuid4())
    jobs.extend([mine, foreign])
    assert client.delete(url(mine)).status_code == 200
    assert client.delete(url(mine)).status_code == 404
    assert client.delete(url(foreign)).status_code == 404


def test_restore_within_retention_clears_deleted_at(api):
    client, owner, jobs, _ = api
    job = make_job(owner)
    job.deleted_at = datetime.now(UTC) - timedelta(days=29)
    jobs.append(job)
    response = client.post(url(job, "/restore"))
    assert response.status_code == 200
    assert response.json()["data"]["jobId"] == str(job.id)
    assert job.deleted_at is None


def test_restore_after_retention_is_404(api):
    client, owner, jobs, _ = api
    job = make_job(owner)
    stamp = datetime.now(UTC) - timedelta(days=31)
    job.deleted_at = stamp
    jobs.append(job)
    assert client.post(url(job, "/restore")).status_code == 404
    assert job.deleted_at == stamp


def test_restore_of_live_or_foreign_job_is_404(api):
    client, owner, jobs, _ = api
    live, foreign = make_job(owner), make_job(uuid.uuid4())
    foreign.deleted_at = datetime.now(UTC)
    jobs.extend([live, foreign])
    assert client.post(url(live, "/restore")).status_code == 404
    assert client.post(url(foreign, "/restore")).status_code == 404


@pytest.mark.parametrize(
    ("method", "suffix"), [("patch", ""), ("delete", ""), ("post", "/restore")]
)
def test_actions_require_login(api, method, suffix):
    client, _, _, _ = api
    app.dependency_overrides.pop(require_user)
    response = getattr(client, method)(f"/api/v1/cvs/{uuid.uuid4()}{suffix}")
    assert response.status_code == 401
