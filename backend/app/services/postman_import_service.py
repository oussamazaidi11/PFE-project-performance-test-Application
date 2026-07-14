import json
from typing import Any
from urllib.parse import urlencode

from sqlalchemy.orm import Session

from app.models.scenario import Scenario
from app.models.tester import Tester
from app.schemas.scenario import PostmanImportRequest


def _find_request_items(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    request_items: list[dict[str, Any]] = []

    for item in items:
        if "request" in item:
            request_items.append(item)

        child_items = item.get("item", [])
        if child_items:
            request_items.extend(_find_request_items(child_items))

    return request_items


def _select_request_item(
    request_items: list[dict[str, Any]],
    request_name: str | None,
) -> dict[str, Any]:
    if not request_items:
        raise ValueError("No importable requests found in the Postman collection.")

    if request_name is None:
        return request_items[0]

    for item in request_items:
        if item.get("name") == request_name:
            return item

    raise ValueError(f"Request '{request_name}' not found in the Postman collection.")


def _extract_url(request_data: dict[str, Any]) -> str:
    url_data = request_data.get("url")

    if isinstance(url_data, str):
        return url_data

    if not isinstance(url_data, dict):
        raise ValueError("Invalid Postman request URL format.")

    raw_url = url_data.get("raw")
    if raw_url:
        return raw_url

    protocol = url_data.get("protocol", "http")
    host_parts = url_data.get("host", [])
    path_parts = url_data.get("path", [])

    host = ".".join(host_parts) if isinstance(host_parts, list) else str(host_parts)
    path = "/".join(path_parts) if isinstance(path_parts, list) else str(path_parts)

    url = f"{protocol}://{host}"
    if path:
        url = f"{url}/{path}"

    query_params = url_data.get("query", [])
    if query_params:
        query_dict = {
            param.get("key"): param.get("value", "")
            for param in query_params
            if param.get("key")
        }
        if query_dict:
            url = f"{url}?{urlencode(query_dict)}"

    return url


def _extract_headers(request_data: dict[str, Any]) -> str | None:
    headers = request_data.get("header", [])
    if not headers:
        return None

    header_dict = {}
    for header in headers:
        key = header.get("key")
        if not key:
            continue
        header_dict[key] = header.get("value", "")

    return json.dumps(header_dict) if header_dict else None


def _extract_query_params(request_data: dict[str, Any]) -> str | None:
    url_data = request_data.get("url", {})
    if not isinstance(url_data, dict):
        return None

    query_params = url_data.get("query", [])
    if not query_params:
        return None

    query_dict = {}
    for param in query_params:
        key = param.get("key")
        if not key:
            continue
        query_dict[key] = param.get("value", "")

    return json.dumps(query_dict) if query_dict else None


def _extract_body(request_data: dict[str, Any]) -> str | None:
    body_data = request_data.get("body")
    if not body_data or not isinstance(body_data, dict):
        return None

    mode = body_data.get("mode")

    if mode == "raw":
        return body_data.get("raw")

    if mode == "urlencoded":
        urlencoded_items = body_data.get("urlencoded", [])
        body_dict = {
            item.get("key"): item.get("value", "")
            for item in urlencoded_items
            if item.get("key")
        }
        return json.dumps(body_dict) if body_dict else None

    if mode == "formdata":
        formdata_items = body_data.get("formdata", [])
        body_dict = {
            item.get("key"): item.get("value", "")
            for item in formdata_items
            if item.get("key")
        }
        return json.dumps(body_dict) if body_dict else None

    return None


def create_scenario_from_postman_import(
    db: Session,
    import_data: PostmanImportRequest,
    tester: Tester,
) -> Scenario:
    collection = import_data.collection
    items = collection.get("item", [])

    if not items:
        raise ValueError("The Postman collection does not contain any items.")

    request_items = _find_request_items(items)
    selected_item = _select_request_item(request_items, import_data.request_name)

    request_data = selected_item.get("request", {})
    if not request_data:
        raise ValueError("Selected Postman item does not contain a valid request.")

    scenario = Scenario(
        tester_id=tester.id,
        name=import_data.name,
        description=import_data.description,
        request_name=selected_item.get("name"),
        target_url=_extract_url(request_data),
        method=str(request_data.get("method", "GET")).upper(),
        headers=_extract_headers(request_data),
        query_params=_extract_query_params(request_data),
        body=_extract_body(request_data),
        import_source="postman",
        test_type=import_data.test_type,
        users_count=import_data.users_count,
        duration_seconds=import_data.duration_seconds,
        ramp_up_rate=import_data.ramp_up_rate,
        max_users=import_data.max_users,
        step_increment=import_data.step_increment,
    )

    db.add(scenario)
    db.commit()
    db.refresh(scenario)

    return scenario