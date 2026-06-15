from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from src.constants.error_codes import ERROR_CODES
from src.constants.resource import ResourceType


class ResourceBase(BaseModel):
    title: str
    description: str
    type: str
    content: str
    cover_url: str | None = None
    duration: int | None = None
    mood_tags: list[str] = Field(default_factory=list)
    suitable_mood_level_min: int = Field(ge=1, le=10, default=1)
    suitable_mood_level_max: int = Field(ge=1, le=10, default=10)
    assessment_categories: list[str] = Field(default_factory=list)

    @field_validator("type")
    @classmethod
    def validate_type(cls, value: str) -> str:
        allowed = {item.value for item in ResourceType}
        if value not in allowed:
            raise ValueError(f"{ERROR_CODES['RESOURCE_TYPE_INVALID']}: {value}")
        return value


class ResourceCreate(ResourceBase):
    pass


class ResourceUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    type: str | None = None
    content: str | None = None
    cover_url: str | None = None
    duration: int | None = None
    mood_tags: list[str] | None = None
    suitable_mood_level_min: int | None = Field(default=None, ge=1, le=10)
    suitable_mood_level_max: int | None = Field(default=None, ge=1, le=10)
    assessment_categories: list[str] | None = None


class ResourceRead(ResourceBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ResourceRecommendResult(BaseModel):
    resources: list[ResourceRead]
    is_low_mood: bool
    avg_mood_level: float
    dominant_tags: list[str]
    assessment_results: list[dict]
