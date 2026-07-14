from urllib.parse import urlencode

import requests
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.core.config import (
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI,
    FRONTEND_URL,
)
from app.core.database import get_db
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.tester import TesterCreate, TesterRead
from app.services.auth_service import (
    authenticate_tester,
    create_token_response,
    register_or_login_google_tester,
    register_tester,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=TesterRead,
    status_code=status.HTTP_201_CREATED,
)
def register(
    tester_data: TesterCreate,
    db: Session = Depends(get_db),
):
    try:
        tester = register_tester(db, tester_data)
        return tester
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
)
def login(
    credentials: LoginRequest,
    db: Session = Depends(get_db),
):
    try:
        tester = authenticate_tester(db, credentials)
        return create_token_response(tester)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        ) from exc


@router.get("/google/login")
def google_login():
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google OAuth is not configured.",
        )

    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "prompt": "select_account",
    }

    google_url = "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode(params)
    return RedirectResponse(google_url)


@router.get("/google/callback")
def google_callback(
    code: str,
    db: Session = Depends(get_db),
):
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google OAuth is not configured.",
        )

    token_response = requests.post(
        "https://oauth2.googleapis.com/token",
        data={
            "code": code,
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri": GOOGLE_REDIRECT_URI,
            "grant_type": "authorization_code",
        },
        timeout=15,
    )

    if token_response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to exchange Google code.",
        )

    token_data = token_response.json()
    access_token = token_data.get("access_token")

    userinfo_response = requests.get(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        headers={"Authorization": f"Bearer {access_token}"},
        timeout=15,
    )

    if userinfo_response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to fetch Google user info.",
        )

    userinfo = userinfo_response.json()

    google_id = userinfo.get("sub")
    email = userinfo.get("email")
    full_name = userinfo.get("name", "")
    picture = userinfo.get("picture")
    email_verified = userinfo.get("email_verified", False)

    if not google_id or not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Google account data.",
        )

    name_parts = full_name.strip().split(" ", 1)
    first_name = name_parts[0] if name_parts and name_parts[0] else None
    last_name = name_parts[1] if len(name_parts) > 1 else None

    tester = register_or_login_google_tester(
        db,
        google_id=google_id,
        email=email,
        first_name=first_name,
        last_name=last_name,
        avatar_url=picture,
        email_verified=email_verified,
    )

    token = create_token_response(tester)

    return RedirectResponse(
        url=f"{FRONTEND_URL}/auth/google/success?token={token.access_token}"
    )