from fastapi import APIRouter
from app.core.database import check_db_connection

router = APIRouter(tags=["health"])

@router.get("/health")
def health():
    db_ok = check_db_connection()
    return {"status": "ok", "db": "ok" if db_ok else "down"}
