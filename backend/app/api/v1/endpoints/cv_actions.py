import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_user
from app.db.session import get_db
from app.models.job import Job
from app.models.user import User
from app.schemas.app_lists import CvSummary
from app.schemas.common import WrappedResponse
from app.schemas.cv_actions import DeletedCv, RenameCvBody
from app.services.app_lists.cv_summaries import cv_summaries
from app.services.cvs.actions import delete_cv, rename_cv, restore_cv
from app.services.cvs.lookup import CvNotFoundError

router = APIRouter()


def summary_of(job: Job) -> WrappedResponse[CvSummary]:
    return WrappedResponse(data=cv_summaries([job])[0])


@router.patch(
    "/cvs/{job_id}",
    response_model=WrappedResponse[CvSummary],
    response_model_by_alias=True,
)
async def rename_cv_endpoint(
    job_id: uuid.UUID,
    body: RenameCvBody,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_user),
) -> WrappedResponse[CvSummary]:
    try:
        return summary_of(await rename_cv(db, user, job_id, body.file_name))
    except CvNotFoundError:
        raise HTTPException(status_code=404, detail="CV not found.") from None


@router.delete(
    "/cvs/{job_id}",
    response_model=WrappedResponse[DeletedCv],
    response_model_by_alias=True,
)
async def delete_cv_endpoint(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_user),
) -> WrappedResponse[DeletedCv]:
    try:
        deleted_at = await delete_cv(db, user, job_id)
    except CvNotFoundError:
        raise HTTPException(status_code=404, detail="CV not found.") from None
    return WrappedResponse(
        data=DeletedCv(job_id=str(job_id), deleted_at=deleted_at.isoformat())
    )


@router.post(
    "/cvs/{job_id}/restore",
    response_model=WrappedResponse[CvSummary],
    response_model_by_alias=True,
)
async def restore_cv_endpoint(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_user),
) -> WrappedResponse[CvSummary]:
    try:
        return summary_of(await restore_cv(db, user, job_id))
    except CvNotFoundError:
        raise HTTPException(status_code=404, detail="CV not found.") from None
