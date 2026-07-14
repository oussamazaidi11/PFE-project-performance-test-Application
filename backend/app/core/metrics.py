from prometheus_client import Gauge

avg_response_time_gauge = Gauge(
    "perflab_avg_response_time",
    "Average response time of the running test",
    ["test_id", "scenario_id"],
)

throughput_gauge = Gauge(
    "perflab_throughput",
    "Throughput of the running test",
    ["test_id", "scenario_id"],
)

p95_gauge = Gauge(
    "perflab_p95",
    "P95 response time of the running test",
    ["test_id", "scenario_id"],
)

p99_gauge = Gauge(
    "perflab_p99",
    "P99 response time of the running test",
    ["test_id", "scenario_id"],
)

error_rate_gauge = Gauge(
    "perflab_error_rate",
    "Error rate of the running test",
    ["test_id", "scenario_id"],
)

cpu_usage_gauge = Gauge(
    "perflab_cpu_usage",
    "CPU usage during the running test",
    ["test_id", "scenario_id"],
)

memory_usage_gauge = Gauge(
    "perflab_memory_usage",
    "Memory usage during the running test",
    ["test_id", "scenario_id"],
)