import uuid

from sqlalchemy import Column, DateTime, Float, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class Metric(Base):
    __tablename__ = "metrics"

    # Primary Key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Foreign Key
    test_id = Column(
        UUID(as_uuid=True),
        ForeignKey("tests.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Measurement Timestamp
    timestamp = Column(DateTime(timezone=True), nullable=False)

    # Application Metrics
    avg_response_time = Column(Float, nullable=False)
    throughput = Column(Float, nullable=False)
    p95 = Column(Float, nullable=False)
    p99 = Column(Float, nullable=False)
    error_rate = Column(Float, nullable=False)

    # System Metrics
    cpu_usage = Column(Float, nullable=False)
    memory_usage = Column(Float, nullable=False)

    # Relationships
    test = relationship("Test", back_populates="metrics")