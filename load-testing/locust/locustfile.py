import json
from urllib.parse import urlparse

from flask import request, jsonify
from locust import HttpUser, between, task, events

REQUEST_CONFIG = {
    "request_name": "target_request",
    "method": "GET",
    "host": None,
    "path": "/",
    "headers": {},
    "query_params": {},
    "body": None,
}


def apply_request_config(data):
    target_url = data.get("target_url")
    parsed_url = urlparse(target_url)

    path = parsed_url.path or "/"
    if parsed_url.query:
        path = f"{path}?{parsed_url.query}"

    REQUEST_CONFIG["request_name"] = data.get("request_name") or "target_request"
    REQUEST_CONFIG["method"] = str(data.get("method") or "GET").upper()
    REQUEST_CONFIG["host"] = f"{parsed_url.scheme}://{parsed_url.netloc}"
    REQUEST_CONFIG["path"] = path
    REQUEST_CONFIG["headers"] = data.get("headers") or {}
    REQUEST_CONFIG["query_params"] = data.get("query_params") or {}
    REQUEST_CONFIG["body"] = data.get("body")


@events.init.add_listener
def on_locust_init(environment, **kwargs):
    runner = environment.runner
    web_app = environment.web_ui.app if environment.web_ui else None

    # worker/master message handler
    if runner:
        def receive_request_config(environment, msg, **kw):
            apply_request_config(msg.data)
            environment.host = REQUEST_CONFIG["host"]
            print("WORKER RECEIVED CONFIG:", REQUEST_CONFIG)

        runner.register_message("request_config", receive_request_config)

    if not web_app:
        return

    @web_app.route("/set-request-config", methods=["POST"])
    def set_request_config():
        data = request.get_json(silent=True) or {}

        target_url = data.get("target_url")
        if not target_url:
            return jsonify({"success": False, "message": "target_url is required"}), 400

        apply_request_config(data)
        environment.host = REQUEST_CONFIG["host"]

        # send config from master to all workers
        if environment.runner:
            environment.runner.send_message("request_config", data)

        print("MASTER SET CONFIG:", REQUEST_CONFIG)

        return jsonify({"success": True, "request_config": REQUEST_CONFIG})


class ScenarioUser(HttpUser):
    wait_time = between(1, 2)

    @task
    def load_test_target_endpoint(self):
        request_method = REQUEST_CONFIG["method"]
        request_name = REQUEST_CONFIG["request_name"]
        request_path = REQUEST_CONFIG["path"]
        request_headers = REQUEST_CONFIG["headers"]
        request_params = REQUEST_CONFIG["query_params"]
        request_body = REQUEST_CONFIG["body"]

        request_kwargs = {
            "headers": request_headers,
            "params": request_params,
            "catch_response": True,
            "name": request_name,
        }

        if request_method in {"POST", "PUT", "PATCH", "DELETE"} and request_body:
            content_type = str(request_headers.get("Content-Type", "")).lower()
            if "application/json" in content_type:
                try:
                    request_kwargs["json"] = json.loads(request_body)
                except (TypeError, ValueError):
                    request_kwargs["data"] = request_body
            else:
                request_kwargs["data"] = request_body

        print("METHOD USED BY USER:", request_method)

        with self.client.request(method=request_method, url=request_path, **request_kwargs) as response:
            if 200 <= response.status_code < 400:
                response.success()
            else:
                response.failure(f"Failed with status {response.status_code}")