from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.health import router as health_router
from app.api.routes.scenario import router as scenarios_router
from app.api.routes.test import router as tests_router
from app.api.routes.report import router as report_router
from app.core.database import Base, engine

from app.models.metric import Metric
from app.models.report import Report
from app.models.scenario import Scenario
from app.models.test import Test
from app.models.tester import Tester

from prometheus_client import make_asgi_app
from app.services.cadvisor_collector import cadvisor_collector

app = FastAPI(title="Performance Testing Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

@app.on_event("startup")
def startup_event():
    cadvisor_collector.start(interval_seconds=5)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(scenarios_router)
app.include_router(tests_router)
app.include_router(report_router)
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)
