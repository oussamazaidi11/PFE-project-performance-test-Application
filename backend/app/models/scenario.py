import uuid

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy import Enum

from app.models.enums import TestType
from app.core.database import Base


class Scenario(Base):
    __tablename__ = "scenarios"

    # Primary Key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Ownership
    tester_id = Column(
        UUID(as_uuid=True),
        ForeignKey("testers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Basic Information
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)

    # Imported request definition
    request_name = Column(String, nullable=True)
    target_url = Column(String, nullable=False)
    method = Column(String, nullable=False, default="GET")
    headers = Column(Text, nullable=True)
    query_params = Column(Text, nullable=True)
    body = Column(Text, nullable=True)
    import_source = Column(String, nullable=True, default="postman")

    # Test Configuration
    test_type = Column(Enum(TestType), nullable=False)
    users_count = Column(Integer, nullable=False)
    duration_seconds = Column(Integer, nullable=False)
    ramp_up_rate = Column(Integer, nullable=False)

    # Optional Parameters (depending on test type)
    max_users = Column(Integer, nullable=True)
    step_increment = Column(Integer, nullable=True)

    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationships
    tester = relationship("Tester", back_populates="scenarios")

    tests = relationship(
        "Test",
        back_populates="scenario",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )