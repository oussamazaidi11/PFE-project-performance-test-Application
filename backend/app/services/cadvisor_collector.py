import os
import time
import threading
from typing import Optional

import requests


class CAdvisorCollector:
    def __init__(self):
        self.cadvisor_url = os.getenv("CADVISOR_URL", "http://cadvisor:8080/metrics")
        self.container_name = os.getenv("CADVISOR_CONTAINER_NAME", "backend")

        self.latest_cpu_percent = 0.0
        self.latest_memory_mb = 0.0

        self._last_cpu_value: Optional[float] = None
        self._last_cpu_ts: Optional[float] = None

        self._running = False
        self._thread: Optional[threading.Thread] = None

    def start(self, interval_seconds: int = 5):
        if self._running:
            return
        self._running = True
        self._thread = threading.Thread(
            target=self._run_loop,
            args=(interval_seconds,),
            daemon=True,
        )
        self._thread.start()

    def stop(self):
        self._running = False

    def _run_loop(self, interval_seconds: int):
        while self._running:
            try:
                self.collect_once()
            except Exception as exc:
                print(f"[cadvisor] collect_once failed: {exc}", flush=True)
            time.sleep(interval_seconds)

    def collect_once(self):
        response = requests.get(self.cadvisor_url, timeout=5)
        response.raise_for_status()
        metrics_text = response.text
        now = time.time()

        memory_bytes = self._extract_memory_bytes(metrics_text, self.container_name)
        cpu_total_seconds = self._extract_cpu_total_seconds(metrics_text, self.container_name)

        if memory_bytes is not None:
            self.latest_memory_mb = memory_bytes / (1024 * 1024)

        if cpu_total_seconds is not None:
            if self._last_cpu_value is not None and self._last_cpu_ts is not None:
                cpu_delta = cpu_total_seconds - self._last_cpu_value
                time_delta = now - self._last_cpu_ts

                if time_delta > 0 and cpu_delta >= 0:
                    # Percentage of one CPU core.
                    self.latest_cpu_percent = (cpu_delta / time_delta) * 100.0

            self._last_cpu_value = cpu_total_seconds
            self._last_cpu_ts = now

    def get_latest(self) -> dict:
        return {
            "cpu_usage": round(self.latest_cpu_percent, 2),
            "memory_usage": round(self.latest_memory_mb, 2),
        }

    def _extract_memory_bytes(self, metrics_text: str, container_name: str) -> Optional[float]:
        candidates = [
            "container_memory_working_set_bytes",
            "container_memory_usage_bytes",
        ]
        for metric_name in candidates:
            value = self._extract_metric_value(metrics_text, metric_name, container_name)
            if value is not None:
                return value
        return None

    def _extract_cpu_total_seconds(self, metrics_text: str, container_name: str) -> Optional[float]:
        return self._extract_metric_value(
            metrics_text,
            "container_cpu_usage_seconds_total",
            container_name,
        )

    def _extract_metric_value(
        self,
        metrics_text: str,
        metric_name: str,
        container_name: str,
    ) -> Optional[float]:
        target_service = f'container_label_com_docker_compose_service="{container_name}"'

        for line in metrics_text.splitlines():
            if not line.startswith(metric_name):
                continue

            # Only keep the Docker Compose service we want, e.g. backend
            if target_service not in line:
                continue

            # Ignore host/system rows
            if 'id="/"' in line or 'id="/system.slice"' in line:
                continue

            try:
                parts = line.split()

                # cAdvisor often exposes: metric{labels} VALUE TIMESTAMP
                # so the metric value is the second-last token
                if len(parts) >= 3:
                    value = float(parts[-2])
                elif len(parts) == 2:
                    value = float(parts[-1])
                else:
                    continue

                print(f"[cadvisor] matched {metric_name}: {line}", flush=True)
                return value

            except ValueError:
                continue

        print(
            f"[cadvisor] no match for metric={metric_name} service={container_name}",
            flush=True,
        )
        return None


cadvisor_collector = CAdvisorCollector()