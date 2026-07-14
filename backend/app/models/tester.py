import uuid

from sqlalchemy import Boolean, Column, DateTime, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Tester(Base):
    __tablename__ = "testers"

    # Primary Key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Identity
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=True)

    # Profile
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)

    # Auth provider
    auth_provider = Column(String, nullable=False, default="local")
    google_id = Column(String, unique=True, nullable=True, index=True)
    email_verified = Column(Boolean, nullable=False, default=False)

    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    scenarios = relationship(
        "Scenario",
        back_populates="tester",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    tests = relationship(
        "Test",
        back_populates="tester",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )