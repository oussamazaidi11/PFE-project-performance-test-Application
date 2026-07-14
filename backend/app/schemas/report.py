from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.models.enums import MimeType


class ReportBase(BaseModel):
    file_path: str
    file_size: float
    mime_type: MimeType


class ReportCreate(ReportBase):
    test_id: UUID


class ReportUpdate(BaseModel):
    file_path: str | None = None
    file_size: float | None = None
    mime_type: MimeType | None = None


class ReportRead(ReportBase):
    id: UUID
    test_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)