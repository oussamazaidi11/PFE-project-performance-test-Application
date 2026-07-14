import threading
import time
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.enums import TestStatus
from app.models.scenario import Scenario
from app.models.test import Test
from app.models.tester import Tester
from app.schemas.test import TestCreate
from app.services.locust_service import start_locust_test, stop_locust_test,get_latest_locust_metrics
from app.services.selenium_services import run_selenium_pretest
from app.services.locust_service import start_live_metrics_polling
from app.services.metric_service import save_test_metrics_snapshot


def schedule_test_auto_stop(test_id: UUID, duration_seconds: int) -> None:
    def _auto_stop():
        time.sleep(duration_seconds)

        db = SessionLocal()
        try:
            test = db.query(Test).filter(Test.id == test_id).first()

            if not test:
                return

            if test.status in {TestStatus.RUNNING, TestStatus.STARTING}:
                complete_test_execution(db, test)
        finally:
            db.close()

    thread = threading.Thread(target=_auto_stop, daemon=True)
    thread.start()


def get_tests_for_tester(db: Session, tester: Tester) -> list[Test]:
    return (
        db.query(Test)
        .filter(Test.tester_id == tester.id)
        .order_by(Test.created_at.desc())
        .all()
    )


def get_test_by_id(db: Session, test_id: UUID, tester: Tester) -> Test | None:
    return (
        db.query(Test)
        .filter(
            Test.id == test_id,
            Test.tester_id == tester.id,
        )
        .first()
    )


def get_scenario_for_execution(
    db: Session,
    scenario_id: UUID,
    tester: Tester,
) -> Scenario | None:
    return (
        db.query(Scenario)
        .filter(
            Scenario.id == scenario_id,
            Scenario.tester_id == tester.id,
        )
        .first()
    )


def create_test_execution(
    db: Session,
    test_data: TestCreate,
    tester: Tester,
) -> Test | None:
    scenario = get_scenario_for_execution(db, test_data.scenario_id, tester)

    if not scenario:
        return None

    # Use overrides if provided, otherwise fallback to scenario values
    users_count = (
        test_data.users_count
        if test_data.users_count is not None
        else scenario.users_count
    )
    duration_seconds = (
        test_data.duration_seconds
        if test_data.duration_seconds is not None
        else scenario.duration_seconds
    )
    ramp_up_rate = (
        test_data.ramp_up_rate
        if test_data.ramp_up_rate is not None
        else scenario.ramp_up_rate
    )
    max_users = (
        test_data.max_users
        if test_data.max_users is not None
        else scenario.max_users
    )
    step_increment = (
        test_data.step_increment
        if test_data.step_increment is not None
        else scenario.step_increment
    )

    new_test = Test(
        scenario_id=scenario.id,
        tester_id=tester.id,
        status=TestStatus.QUEUED,
        validation_passed=None,
        error_message=None,
        # Snapshot fields
        scenario_name=scenario.name,
        request_name=scenario.request_name,
        target_url=scenario.target_url,
        method=scenario.method,
        headers=scenario.headers,
        query_params=scenario.query_params,
        body=scenario.body,
        import_source=scenario.import_source,
        test_type=scenario.test_type,
        users_count=users_count,
        duration_seconds=duration_seconds,
        ramp_up_rate=ramp_up_rate,
        max_users=max_users,
        step_increment=step_increment,
    )

    db.add(new_test)
    db.commit()
    db.refresh(new_test)

    # Lifecycle: QUEUED -> STARTING
    mark_test_as_starting(db, new_test)

    # -----------------------------
    # PRE-TEST VALIDATION (SELENIUM)
    # -----------------------------
    validation_result = run_selenium_pretest(scenario)

    if not validation_result["passed"]:
        new_test.validation_passed = False
        db.commit()
        db.refresh(new_test)

        return mark_test_as_failed(
            db,
            new_test,
            error_message=validation_result["message"],
        )

    new_test.validation_passed = True
    db.commit()
    db.refresh(new_test)

    # -----------------------------
    # START LOCUST ONLY IF PRE-TEST PASSED
    # -----------------------------
    started = start_locust_test(new_test)

    if not started:
        return mark_test_as_failed(
            db,
            new_test,
            error_message="Failed to start Locust test.",
        )

    # Lifecycle: STARTING -> RUNNING
    running_test = mark_test_as_running(db, new_test)
    #starts the background metrics updates when a test enters RUNNING
    start_live_metrics_polling(running_test)

    # Auto-stop after configured duration
    schedule_test_auto_stop(running_test.id, running_test.duration_seconds)

    return running_test


def stop_test_execution(db: Session, test: Test) -> Test:
    stopped = stop_locust_test(test)
    final_metrics = get_latest_locust_metrics()

    if not stopped:
        return mark_test_as_failed(
            db,
            test,
            error_message="Failed to stop Locust test.",
        )
    if final_metrics:
        save_test_metrics_snapshot(db, test, final_metrics)


    return mark_test_as_stopped(db, test)


def complete_test_execution(db: Session, test: Test) -> Test:
    stopped = stop_locust_test(test)
    final_metrics = get_latest_locust_metrics()
    if not stopped:
        return mark_test_as_failed(
            db,
            test,
            error_message="Failed to stop Locust test after duration.",
        )
    if final_metrics:
        save_test_metrics_snapshot(db, test, final_metrics)

    return mark_test_as_done(db, test)


def mark_test_as_starting(db: Session, test: Test) -> Test:
    test.status = TestStatus.STARTING
    db.commit()
    db.refresh(test)
    return test


def mark_test_as_running(db: Session, test: Test) -> Test:
    test.status = TestStatus.RUNNING
    test.started_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(test)
    return test


def mark_test_as_done(db: Session, test: Test) -> Test:
    test.status = TestStatus.DONE
    test.ended_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(test)
    return test


def mark_test_as_failed(
    db: Session,
    test: Test,
    error_message: str | None = None,
) -> Test:
    test.status = TestStatus.FAILED
    test.error_message = error_message
    test.ended_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(test)
    return test


def mark_test_as_stopped(db: Session, test: Test) -> Test:
    test.status = TestStatus.STOPPED
    test.ended_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(test)
    return test