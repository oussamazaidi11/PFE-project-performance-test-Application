from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, HttpUrl

from app.models.enums import TestStatus, TestType


# ========================
# Base
# ========================
class TestBase(BaseModel):
    scenario_id: UUID


# ========================
# Create / Launch Test
# ========================
class TestCreate(TestBase):
    # Optional overrides (for future flexibility)
    users_count: int | None = None
    duration_seconds: int | None = None
    ramp_up_rate: int | None = None
    max_users: int | None = None
    step_increment: int | None = None


# ========================
# Update (internal use)
# ========================
class TestUpdate(BaseModel):
    status: TestStatus | None = None
    validation_passed: bool | None = None
    error_message: str | None = None
    started_at: datetime | None = None
    ended_at: datetime | None = None


# ========================
# Read (for frontend)
# ========================
class TestRead(BaseModel):
    id: UUID
    scenario_id: UUID
    tester_id: UUID

    # Execution State
    status: TestStatus
    validation_passed: bool | None = None
    error_message: str | None = None

        # Snapshot Fields
    scenario_name: str
    request_name: str | None = None
    target_url: HttpUrl
    method: str
    headers: str | None = None
    query_params: str | None = None
    body: str | None = None
    import_source: str | None = None

    test_type: TestType
    users_count: int
    duration_seconds: int
    ramp_up_rate: int
    max_users: int | None = None
    step_increment: int | None = None

    # Timestamps
    created_at: datetime
    started_at: datetime | None = None
    ended_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)