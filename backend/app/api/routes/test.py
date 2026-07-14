from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_tester
from app.core.database import get_db
from app.models.enums import TestStatus
from app.models.tester import Tester
from app.schemas.test import TestCreate, TestRead
from app.services.test_execution_service import (
    create_test_execution,
    get_test_by_id,
    get_tests_for_tester,
    stop_test_execution,
)

router = APIRouter(prefix="/tests", tags=["Tests"])


@router.get(
    "/",
    response_model=list[TestRead],
    status_code=status.HTTP_200_OK,
)
def read_tests(
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    return get_tests_for_tester(db, current_tester)


@router.get(
    "/{test_id}",
    response_model=TestRead,
    status_code=status.HTTP_200_OK,
)
def read_test(
    test_id: UUID,
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    test = get_test_by_id(db, test_id, current_tester)

    if not test:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test not found.",
        )

    return test


@router.post(
    "/",
    response_model=TestRead,
    status_code=status.HTTP_201_CREATED,
)
def create_new_test(
    test_data: TestCreate,
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    test = create_test_execution(db, test_data, current_tester)

    if not test:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scenario not found.",
        )

    return test


@router.post(
    "/{test_id}/stop",
    response_model=TestRead,
    status_code=status.HTTP_200_OK,
)
def stop_test(
    test_id: UUID,
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    test = get_test_by_id(db, test_id, current_tester)

    if not test:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test not found.",
        )

    if test.status in {
        TestStatus.DONE,
        TestStatus.FAILED,
        TestStatus.STOPPED,
    }:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Test is already finished.",
        )

    return stop_test_execution(db, test)