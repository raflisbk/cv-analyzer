from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.app_lists import to_camel
from app.services.cvs.names import clean_file_name


class RenameCvBody(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    file_name: str = Field(max_length=1000)

    @field_validator("file_name")
    @classmethod
    def validate_file_name(cls, value: str) -> str:
        return clean_file_name(value)


class DeletedCv(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    job_id: str
    deleted_at: str
