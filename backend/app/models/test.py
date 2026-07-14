import uuid

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base
from app.models.enums import TestStatus, TestType


class Test(Base):
    __tablename__ = "tests"

    # Primary Key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Foreign Keys
    scenario_id = Column(
        UUID(as_uuid=True),
        ForeignKey("scenarios.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    tester_id = Column(
        UUID(as_uuid=True),
        ForeignKey("testers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Execution State
    status = Column(
        SqlEnum(TestStatus),
        nullable=False,
        default=TestStatus.QUEUED,
        index=True,
    )
    validation_passed = Column(Boolean, nullable=True)
    error_message = Column(Text, nullable=True)

        # Scenario Snapshot Fields
    scenario_name = Column(String, nullable=False)
    request_name = Column(String, nullable=True)
    target_url = Column(String, nullable=False)
    method = Column(String, nullable=False, default="GET")
    headers = Column(Text, nullable=True)
    query_params = Column(Text, nullable=True)
    body = Column(Text, nullable=True)
    import_source = Column(String, nullable=True)

    test_type = Column(SqlEnum(TestType), nullable=False)
    users_count = Column(Integer, nullable=False)
    duration_seconds = Column(Integer, nullable=False)
    ramp_up_rate = Column(Integer, nullable=False)
    max_users = Column(Integer, nullable=True)
    step_increment = Column(Integer, nullable=True)

    # Timestamps
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    started_at = Column(DateTime(timezone=True), nullable=True)
    ended_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    tester = relationship("Tester", back_populates="tests")
    scenario = relationship("Scenario", back_populates="tests")

    metrics = relationship(
        "Metric",
        back_populates="test",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    reports = relationship(
        "Report",
        back_populates="test",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )