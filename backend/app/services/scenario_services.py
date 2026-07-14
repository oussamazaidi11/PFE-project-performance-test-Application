from uuid import UUID

from sqlalchemy.orm import Session

from app.models.scenario import Scenario
from app.models.tester import Tester
from app.schemas.scenario import ScenarioCreate, ScenarioUpdate


def get_scenarios_for_tester(db: Session, tester: Tester) -> list[Scenario]:
    return db.query(Scenario).filter(Scenario.tester_id == tester.id).all()


def create_scenario(
    db: Session,
    scenario_data: ScenarioCreate,
    tester: Tester,
) -> Scenario:
    new_scenario = Scenario(
        tester_id=tester.id,
        name=scenario_data.name,
        description=scenario_data.description,

        request_name=scenario_data.request_name,
        target_url=str(scenario_data.target_url),
        method=scenario_data.method,
        headers=scenario_data.headers,
        query_params=scenario_data.query_params,
        body=scenario_data.body,
        import_source=scenario_data.import_source,

        test_type=scenario_data.test_type,
        users_count=scenario_data.users_count,
        duration_seconds=scenario_data.duration_seconds,
        ramp_up_rate=scenario_data.ramp_up_rate,
        max_users=scenario_data.max_users,
        step_increment=scenario_data.step_increment,
    )

    db.add(new_scenario)
    db.commit()
    db.refresh(new_scenario)

    return new_scenario


def get_scenario_by_id(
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

def update_scenario(
    db: Session,
    scenario_id: UUID,
    scenario_data: ScenarioUpdate,
    tester: Tester,
) -> Scenario | None:
    scenario = get_scenario_by_id(db, scenario_id, tester)

    if not scenario:
        return None

    update_data = scenario_data.model_dump(exclude_unset=True)

    if "target_url" in update_data:
        update_data["target_url"] = str(update_data["target_url"])

    for field, value in update_data.items():
        setattr(scenario, field, value)

    db.commit()
    db.refresh(scenario)

    return scenario


def delete_scenario(
    db: Session,
    scenario_id: UUID,
    tester: Tester,
) -> bool:
    scenario = get_scenario_by_id(db, scenario_id, tester)

    if not scenario:
        return False

    db.delete(scenario)
    db.commit()

    return True