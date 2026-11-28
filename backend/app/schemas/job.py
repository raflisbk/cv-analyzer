from datetime import datetime
from typing import Annotated, Any

from pydantic import BaseModel, BeforeValidator, ConfigDict, model_validator

from app.models.job import JobStatus
from app.services.progress.scores_event import exposed_scores


class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Annotated[str, BeforeValidator(str)]
    status: JobStatus
    file_id: str
    stages: dict[str, bool]
    error: str | None = None
    file_metadata: dict[str, Any]
    result: dict[str, Any] | None = None
    scores: dict[str, int] | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def expose_scores_once_grammar_finished(cls, job: Any) -> Any:
        if isinstance(job, dict):
            return job
        data = {name: getattr(job, name) for name in cls.model_fields}
        data["scores"] = exposed_scores(job.scores, job.grammar_issues)
        return data
