
from app.core.metrics import (
    avg_response_time_gauge,
    throughput_gauge,
    p95_gauge,
    p99_gauge,
    error_rate_gauge,
    cpu_usage_gauge,
    memory_usage_gauge,
)


def update_live_metrics(test_id: str, scenario_id: str, metrics: dict):
    labels = {"test_id": test_id, "scenario_id": scenario_id}

    avg_response_time_gauge.labels(**labels).set(metrics["avg_response_time"])
    throughput_gauge.labels(**labels).set(metrics["throughput"])
    p95_gauge.labels(**labels).set(metrics["p95"])
    p99_gauge.labels(**labels).set(metrics["p99"])
    error_rate_gauge.labels(**labels).set(metrics["error_rate"])
    cpu_usage_gauge.labels(**labels).set(metrics["cpu_usage"])
    memory_usage_gauge.labels(**labels).set(metrics["memory_usage"])
