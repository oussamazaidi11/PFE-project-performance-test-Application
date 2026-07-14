from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_tester
from app.core.database import get_db
from app.models.tester import Tester
from app.schemas.scenario import (
    ScenarioCreate,
    ScenarioRead,
    ScenarioUpdate,
    PostmanImportRequest,
)
from app.services.scenario_services import (
    create_scenario,
    delete_scenario,
    get_scenarios_for_tester,
    update_scenario,
)
from app.services.postman_import_service import create_scenario_from_postman_import

router = APIRouter(prefix="/scenarios", tags=["Scenarios"])


@router.get(
    "/",
    response_model=list[ScenarioRead],
    status_code=status.HTTP_200_OK,
)
def read_scenarios(
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    return get_scenarios_for_tester(db, current_tester)


@router.post(
    "/",
    response_model=ScenarioRead,
    status_code=status.HTTP_201_CREATED,
)
def create_new_scenario(
    scenario_data: ScenarioCreate,
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    return create_scenario(db, scenario_data, current_tester)


@router.post(
    "/import-postman",
    response_model=ScenarioRead,
    status_code=status.HTTP_201_CREATED,
)
def import_postman_scenario(
    import_data: PostmanImportRequest,
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    try:
        return create_scenario_from_postman_import(
            db=db,
            import_data=import_data,
            tester=current_tester,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.patch(
    "/{scenario_id}",
    response_model=ScenarioRead,
    status_code=status.HTTP_200_OK,
)
def patch_scenario(
    scenario_id: UUID,
    scenario_data: ScenarioUpdate,
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    updated_scenario = update_scenario(
        db=db,
        scenario_id=scenario_id,
        scenario_data=scenario_data,
        tester=current_tester,
    )

    if not updated_scenario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scenario not found.",
        )

    return updated_scenario


@router.delete(
    "/{scenario_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_scenario(
    scenario_id: UUID,
    db: Session = Depends(get_db),
    current_tester: Tester = Depends(get_current_tester),
):
    deleted = delete_scenario(
        db=db,
        scenario_id=scenario_id,
        tester=current_tester,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scenario not found.",
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)