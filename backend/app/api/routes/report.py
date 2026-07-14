from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.enums import MimeType
from app.services.generate_report_service import generate_report_service


router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)


class GenerateReportRequest(BaseModel):
    description: str
    mime_type: MimeType


@router.post("/tests/{test_id}/generate")
def generate_report(
    test_id: UUID,
    request: GenerateReportRequest,
    db: Session = Depends(get_db),
):
    try:
        result = generate_report_service(
            db=db,
            test_id=test_id,
            description=request.description,
            mime_type=request.mime_type,
        )

        return Response(
            content=result["file_content"],
            media_type=result["content_type"],
            headers={
                "Content-Disposition": f'attachment; filename="{result["filename"]}"'
            },
        )

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))