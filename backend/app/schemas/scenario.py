from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, HttpUrl

from app.models.enums import TestType


class ScenarioBase(BaseModel):
    name: str
    description: str | None = None

    # Imported request definition
    request_name: str | None = None
    target_url: HttpUrl
    method: str = "GET"
    headers: str | None = None
    query_params: str | None = None
    body: str | None = None
    import_source: str | None = "postman"

    # Load config
    test_type: TestType
    users_count: int
    duration_seconds: int
    ramp_up_rate: int
    max_users: int | None = None
    step_increment: int | None = None


class ScenarioCreate(ScenarioBase):
    pass


class ScenarioUpdate(BaseModel):
    name: str | None = None
    description: str | None = None

    request_name: str | None = None
    target_url: HttpUrl | None = None
    method: str | None = None
    headers: str | None = None
    query_params: str | None = None
    body: str | None = None
    import_source: str | None = None

    test_type: TestType | None = None
    users_count: int | None = None
    duration_seconds: int | None = None
    ramp_up_rate: int | None = None
    max_users: int | None = None
    step_increment: int | None = None

class PostmanImportRequest(BaseModel):
    collection: dict
    request_name: str | None = None

    name: str
    description: str | None = None
    test_type: TestType
    users_count: int
    duration_seconds: int
    ramp_up_rate: int
    max_users: int | None = None
    step_increment: int | None = None

    
class ScenarioRead(ScenarioBase):
    id: UUID
    tester_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)