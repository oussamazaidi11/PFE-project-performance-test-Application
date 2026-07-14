from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.metric import Metric
from app.models.test import Test


def save_test_metrics_snapshot(
    db: Session,
    test: Test,
    metrics: dict,
) -> Metric:
    metric = Metric(
        test_id=test.id,
        timestamp=datetime.now(timezone.utc),
        avg_response_time=metrics.get("avg_response_time", 0.0),
        throughput=metrics.get("throughput", 0.0),
        p95=metrics.get("p95", 0.0),
        p99=metrics.get("p99", 0.0),
        error_rate=metrics.get("error_rate", 0.0),
        cpu_usage=metrics.get("cpu_usage", 0.0),
        memory_usage=metrics.get("memory_usage", 0.0),
    )

    db.add(metric)
    db.commit()
    db.refresh(metric)
    return metric
def get_test_metrics(
    db: Session,
    test_id: int,
) -> List[Metric]:
    return (
        db.query(Metric)
        .filter(Metric.test_id == test_id)
        .order_by(Metric.timestamp.desc())
        .all()
    )

def get_latest_test_metric(
    db: Session,
    test_id: int,
) -> Optional[Metric]:
    return (
        db.query(Metric)
        .filter(Metric.test_id == test_id)
        .order_by(Metric.timestamp.desc())
        .first()
    )