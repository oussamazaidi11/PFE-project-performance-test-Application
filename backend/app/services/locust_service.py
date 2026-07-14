import logging
import threading
import time
from typing import Any
import json

import requests
from app.services.cadvisor_collector import cadvisor_collector
from app.core.live_metrics import update_live_metrics
from app.models.test import Test

logger = logging.getLogger(__name__)

LOCUST_MASTER_URL = "http://locust-master:8089"
LOCUST_TIMEOUT = 10
LOCUST_POLL_INTERVAL_SECONDS = 5


def start_locust_test(test: Test) -> bool:
    """
    Configure the Locust request, then start a Locust swarm through the
    Locust master web API.

    Returns True if the swarm was started successfully, otherwise False.
    """
    request_config_payload = {
        "request_name": test.request_name or test.scenario_name,
        "method": test.method,
        "target_url": str(test.target_url),
        "headers": json.loads(test.headers) if test.headers else {},
        "query_params": json.loads(test.query_params) if test.query_params else {},
        "body": test.body,
    }

    swarm_payload = {
        "user_count": str(test.users_count),
        "spawn_rate": str(test.ramp_up_rate),
        "host": str(test.target_url),
    }

    try:
        logger.info(
            "Configuring Locust request | test_id=%s | request_name=%s | method=%s | target_url=%s",
            test.id,
            test.request_name or test.scenario_name,
            test.method,
            test.target_url,
        )

        config_response = requests.post(
            f"{LOCUST_MASTER_URL}/set-request-config",
            json=request_config_payload,
            timeout=LOCUST_TIMEOUT,
        )
        config_response.raise_for_status()

        config_data: dict[str, Any] = config_response.json()
        config_success = config_data.get("success", True)

        if not config_success:
            logger.error(
                "Locust request configuration failed | test_id=%s | response=%s",
                test.id,
                config_data,
            )
            return False

        logger.info(
    "Starting Locust test | test_id=%s | scenario_name=%s | host=%s | "
    "method=%s | users=%s | spawn_rate=%s | duration_seconds=%s",
    test.id,
    test.scenario_name,
    test.target_url,
    test.method,  # ✅ ADDED THIS
    test.users_count,
    test.ramp_up_rate,
    test.duration_seconds,
)

        swarm_response = requests.post(
            f"{LOCUST_MASTER_URL}/swarm",
            data=swarm_payload,
            timeout=LOCUST_TIMEOUT,
        )
        swarm_response.raise_for_status()

        swarm_data: dict[str, Any] = swarm_response.json()
        swarm_success = swarm_data.get("success", True)

        if not swarm_success:
            logger.error(
                "Locust swarm start failed | test_id=%s | response=%s",
                test.id,
                swarm_data,
            )
            return False

        logger.info(
            "Locust swarm started successfully | test_id=%s | response=%s",
            test.id,
            swarm_data,
        )
        return True

    except requests.RequestException as exc:
        logger.exception(
            "HTTP error while starting Locust test | test_id=%s | error=%s",
            test.id,
            exc,
        )
        return False
    except ValueError as exc:
        logger.exception(
            "Invalid JSON response while starting Locust test | test_id=%s | error=%s",
            test.id,
            exc,
        )
        return False
    except json.JSONDecodeError as exc:
        logger.exception(
            "Invalid stored request JSON while starting Locust test | test_id=%s | error=%s",
            test.id,
            exc,
        )
        return False
    except Exception as exc:
        logger.exception(
            "Unexpected error while starting Locust test | test_id=%s | error=%s",
            test.id,
            exc,
        )
        return False

def get_latest_locust_metrics() -> dict[str, float] | None:
    stats_payload = get_locust_stats()
    if not stats_payload:
        return None

    return extract_live_metrics(stats_payload)


def stop_locust_test(test: Test) -> bool:
    """
    Stop the current Locust swarm through the Locust master web API.

    Returns True if the swarm was stopped successfully, otherwise False.
    """
    try:
        logger.info(
            "Stopping Locust test | test_id=%s | scenario_name=%s",
            test.id,
            test.scenario_name,
        )

        response = requests.get(
            f"{LOCUST_MASTER_URL}/stop",
            timeout=LOCUST_TIMEOUT,
        )
        response.raise_for_status()

        data: dict[str, Any] = response.json()

        success = data.get("success", True)
        if not success:
            logger.error(
                "Locust stop failed | test_id=%s | response=%s",
                test.id,
                data,
            )
            return False

        logger.info(
            "Locust swarm stopped successfully | test_id=%s | response=%s",
            test.id,
            data,
        )
        return True

    except requests.RequestException as exc:
        logger.exception(
            "HTTP error while stopping Locust test | test_id=%s | error=%s",
            test.id,
            exc,
        )
        return False
    except ValueError as exc:
        logger.exception(
            "Invalid JSON response while stopping Locust test | test_id=%s | error=%s",
            test.id,
            exc,
        )
        return False
    except Exception as exc:
        logger.exception(
            "Unexpected error while stopping Locust test | test_id=%s | error=%s",
            test.id,
            exc,
        )
        return False


def get_locust_stats() -> dict[str, Any] | None:
    """
    Fetch live Locust stats from the Locust master web API.

    Returns the JSON payload on success, otherwise None.
    """
    try:
        response = requests.get(
            f"{LOCUST_MASTER_URL}/stats/requests",
            timeout=LOCUST_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except requests.RequestException as exc:
        logger.exception("HTTP error while fetching Locust stats | error=%s", exc)
        return None
    except ValueError as exc:
        logger.exception("Invalid JSON response while fetching Locust stats | error=%s", exc)
        return None
    except Exception as exc:
        logger.exception("Unexpected error while fetching Locust stats | error=%s", exc)
        return None


def extract_live_metrics(stats_payload: dict[str, Any]) -> dict[str, float]:
    def _to_float(value: Any, default: float = 0.0) -> float:
        try:
            if value is None:
                return default
            return float(value)
        except (TypeError, ValueError):
            return default

    def _find_aggregated_row(stats: list[dict[str, Any]]) -> dict[str, Any]:
        if not stats:
            return {}

        for row in stats:
            if row.get("name") == "Aggregated":
                return row

        for row in stats:
            if str(row.get("name", "")).strip().lower() == "aggregated":
                return row

        return stats[-1]

    def _get_first_number(source: dict[str, Any], keys: list[str]) -> float | None:
        for key in keys:
            if key in source:
                value = source.get(key)
                if value is not None:
                    try:
                        return float(value)
                    except (TypeError, ValueError):
                        print(
                            f"[extract_live_metrics] key {key!r} exists but is not numeric: {value!r}",
                            flush=True,
                        )
        return None

    print("\n========== extract_live_metrics DEBUG START ==========", flush=True)
    print(
        f"[extract_live_metrics] payload top-level keys={list(stats_payload.keys())}",
        flush=True,
    )

    stats = stats_payload.get("stats", [])
    if not stats:
        print("[extract_live_metrics] no stats found, returning zeros", flush=True)
        print("========== extract_live_metrics DEBUG END ==========\n", flush=True)
        return {
            "avg_response_time": 0.0,
            "throughput": 0.0,
            "p95": 0.0,
            "p99": 0.0,
            "error_rate": 0.0,
            "cpu_usage": 0.0,
            "memory_usage": 0.0,
        }

    total = _find_aggregated_row(stats)

    print(
        f"[extract_live_metrics] selected total row: "
        f"name={total.get('name')!r}, method={total.get('method')!r}",
        flush=True,
    )
    print(
        f"[extract_live_metrics] selected total row keys={list(total.keys())}",
        flush=True,
    )

    payload_percentiles = stats_payload.get("current_response_time_percentiles", {}) or {}
    print(
        f"[extract_live_metrics] current_response_time_percentiles={payload_percentiles!r}",
        flush=True,
    )

    # 1) Best source: aggregated row itself
    p95 = _get_first_number(
        total,
        [
            "response_time_percentile_0.95",
            "current_response_time_percentile_0.95",
            "p95",
            "95",
            "0.95",
        ],
    )

    p99 = _get_first_number(
        total,
        [
            "response_time_percentile_0.99",
            "current_response_time_percentile_0.99",
            "p99",
            "99",
            "0.99",
        ],
    )

    print(f"[extract_live_metrics] after total-row lookup -> p95={p95}, p99={p99}", flush=True)

    # 2) Fallback: top-level current percentiles payload
    if p95 is None:
        p95 = _get_first_number(
            payload_percentiles,
            [
                "response_time_percentile_0.95",
                "current_response_time_percentile_0.95",
                "p95",
                "95",
                "0.95",
            ],
        )

    if p99 is None:
        p99 = _get_first_number(
            payload_percentiles,
            [
                "response_time_percentile_0.99",
                "current_response_time_percentile_0.99",
                "p99",
                "99",
                "0.99",
            ],
        )

    print(f"[extract_live_metrics] after payload lookup -> p95={p95}, p99={p99}", flush=True)

    # 3) Optional fallback: if p99 is missing, use p95 temporarily instead of zero
    # because your payload often has p95 but not p99.
    if p95 is not None and p99 is None:
        print(
            "[extract_live_metrics] p99 missing from payload; temporarily mirroring p95",
            flush=True,
        )
        p99 = p95
    resource_metrics = cadvisor_collector.get_latest()

    result = {
            "avg_response_time": _to_float(total.get("avg_response_time", 0.0), 0.0),
            "throughput": _to_float(
            total.get("current_rps", stats_payload.get("total_rps", 0.0)),
            0.0,
            ),
            "p95": _to_float(p95, 0.0),
            "p99": _to_float(p99, 0.0),
            "error_rate": _to_float(stats_payload.get("fail_ratio", 0.0), 0.0),
            "cpu_usage": _to_float(resource_metrics.get("cpu_usage", 0.0), 0.0),
            "memory_usage": _to_float(resource_metrics.get("memory_usage", 0.0), 0.0),
            }

    print(f"[extract_live_metrics] final result={result}", flush=True)
    print("========== extract_live_metrics DEBUG END ==========\n", flush=True)

    return result

def start_live_metrics_polling(test: Test) -> None:
    """
    Start a background polling loop that fetches Locust stats and updates
    Prometheus custom gauges while the test is running.
    """
    def _poll() -> None:
        logger.info(
            "Starting live metrics polling | test_id=%s | scenario_id=%s",
            test.id,
            test.scenario_id,
        )

        while True:
            stats_payload = get_locust_stats()

            if not stats_payload:
                time.sleep(LOCUST_POLL_INTERVAL_SECONDS)
                continue

            state = stats_payload.get("state")
            metrics = extract_live_metrics(stats_payload)

            update_live_metrics(
                test_id=str(test.id),
                scenario_id=str(test.scenario_id),
                metrics=metrics,
            )

            logger.debug(
                "Live metrics updated | test_id=%s | state=%s | metrics=%s",
                test.id,
                state,
                metrics,
            )

            # Stop polling when Locust is no longer actively running/starting/spawning
            if state not in {"ready", "starting", "spawning", "running"}:
                logger.info(
                    "Stopping live metrics polling | test_id=%s | final_state=%s",
                    test.id,
                    state,
                )
                break

            time.sleep(LOCUST_POLL_INTERVAL_SECONDS)

    thread = threading.Thread(target=_poll, daemon=True)
    thread.start()