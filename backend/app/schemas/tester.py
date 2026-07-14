from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr


class TesterBase(BaseModel):
    email: EmailStr
    first_name: str | None = None
    last_name: str | None = None


class TesterCreate(TesterBase):
    password: str


class TesterUpdate(BaseModel):
    email: EmailStr | None = None
    first_name: str | None = None
    last_name: str | None = None
    password: str | None = None


class TesterRead(TesterBase):
    id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)