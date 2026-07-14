from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.tester import Tester

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_tester(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> Tester:
    payload = decode_access_token(token)

    if not payload or "sub" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
        )

    tester = db.query(Tester).filter(Tester.id == payload["sub"]).first()

    if not tester:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Tester not found.",
        )

    return tester