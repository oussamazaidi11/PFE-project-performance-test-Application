from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class MetricBase(BaseModel):
    timestamp: datetime
    avg_response_time: float
    throughput: float
    p95: float
    p99: float
    error_rate: float
    cpu_usage: float
    memory_usage: float


class MetricCreate(MetricBase):
    test_id: UUID


class MetricUpdate(BaseModel):
    timestamp: datetime | None = None
    avg_response_time: float | None = None
    throughput: float | None = None
    p95: float | None = None
    p99: float | None = None
    error_rate: float | None = None
    cpu_usage: float | None = None
    memory_usage: float | None = None


class MetricRead(MetricBase):
    id: UUID
    test_id: UUID

    model_config = ConfigDict(from_attributes=True)