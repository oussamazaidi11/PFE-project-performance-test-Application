import re
from typing import Any
from urllib.parse import urljoin, urlparse

from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

from app.models.scenario import Scenario

SELENIUM_REMOTE_URL = "http://selenium:4444/wd/hub"
SELENIUM_TIMEOUT = 15


def build_driver() -> webdriver.Remote:
    """
    Create a remote Chrome WebDriver connected to the Selenium container.
    """
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    driver = webdriver.Remote(
        command_executor=SELENIUM_REMOTE_URL,
        options=options,
    )
    driver.set_page_load_timeout(SELENIUM_TIMEOUT)
    return driver


def parse_gherkin_steps(script: str | None) -> list[str]:
    """
    Extract executable steps from a cucumber-like text block.
    Keeps only lines starting with Given/When/Then/And.
    """
    if not script:
        return []

    steps: list[str] = []

    for line in script.splitlines():
        line = line.strip()

        if not line:
            continue

        if line.startswith(("Given ", "When ", "Then ", "And ")):
            steps.append(line)

    return steps


def build_navigation_url(base_url: str, path: str) -> str:
    """
    Build a safe navigation URL.

    Supports both:
      - base_url = "https://httpbin.org"
      - base_url = "https://httpbin.org/get"

    Rules:
      - If path is an absolute URL, use it directly.
      - If path == "/", navigate to the exact base_url.
      - Otherwise, join the path against the site origin only,
        so we do not produce bad URLs like:
          https://httpbin.org/get/get
    """
    base_url = base_url.strip()
    path = path.strip()

    if path.startswith(("http://", "https://")):
        return path

    parsed = urlparse(base_url)

    if not parsed.scheme or not parsed.netloc:
        raise ValueError(f"Invalid base_url: {base_url}")

    origin = f"{parsed.scheme}://{parsed.netloc}"

    if path == "/":
        return base_url

    return urljoin(f"{origin}/", path.lstrip("/"))


def execute_step(driver: webdriver.Remote, base_url: str, step: str) -> None:
    """
    Execute one supported cucumber-like step against the browser.
    Supported syntax:
      - Given I navigate to "/path"
      - When I type "value" into "element_id"
      - And I type "value" into "element_id"
      - When I click element "element_id"
      - And I click element "element_id"
      - Then current path should be "/path"
      - Then element "element_id" should exist
    """
    navigate_match = re.match(r'^Given I navigate to "([^"]+)"$', step)
    type_match = re.match(r'^(When|And) I type "([^"]*)" into "([^"]+)"$', step)
    click_match = re.match(r'^(When|And) I click element "([^"]+)"$', step)
    path_match = re.match(r'^Then current path should be "([^"]+)"$', step)
    exists_match = re.match(r'^Then element "([^"]+)" should exist$', step)

    if navigate_match:
        path = navigate_match.group(1)
        final_url = build_navigation_url(base_url, path)
        driver.get(final_url)
        return

    if type_match:
        value = type_match.group(2)
        element_id = type_match.group(3)

        element = WebDriverWait(driver, SELENIUM_TIMEOUT).until(
            EC.presence_of_element_located((By.ID, element_id))
        )
        element.clear()
        element.send_keys(value)
        return

    if click_match:
        element_id = click_match.group(2)

        element = WebDriverWait(driver, SELENIUM_TIMEOUT).until(
            EC.element_to_be_clickable((By.ID, element_id))
        )
        element.click()
        return

    if path_match:
        expected_path = path_match.group(1)

        WebDriverWait(driver, SELENIUM_TIMEOUT).until(
            lambda d: urlparse(d.current_url).path == expected_path
        )
        return

    if exists_match:
        element_id = exists_match.group(1)

        WebDriverWait(driver, SELENIUM_TIMEOUT).until(
            EC.presence_of_element_located((By.ID, element_id))
        )
        return

    raise ValueError(f"Unsupported step: {step}")


def run_selenium_pretest(scenario: Scenario) -> dict[str, Any]:
    """
    Run Selenium pre-test validation using the scenario description as
    cucumber-like script.

    Returns:
        {
            "passed": bool,
            "message": str,
            "steps_executed": int,
        }
    """
    driver: webdriver.Remote | None = None

    try:
        steps = parse_gherkin_steps(scenario.description)

        if not steps:
            return {
                "passed": False,
                "message": "No executable pre-test steps found in scenario description.",
                "steps_executed": 0,
            }

        driver = build_driver()

        for step in steps:
            execute_step(driver, scenario.target_url, step)

        return {
            "passed": True,
            "message": "Pre-test validation passed.",
            "steps_executed": len(steps),
        }

    except TimeoutException as exc:
        return {
            "passed": False,
            "message": "Pre-test validation failed. Please check your scenario steps.",
            "steps_executed": 0,
        }
    except Exception as exc:
        return {
            "passed": False,
            "message": "Pre-test validation failed. Please check your scenario steps.",
            "steps_executed": 0,
        }
    finally:
        if driver is not None:
            driver.quit()