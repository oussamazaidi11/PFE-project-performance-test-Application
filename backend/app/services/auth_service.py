from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.models.tester import Tester
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.tester import TesterCreate


def get_tester_by_email(db: Session, email: str) -> Tester | None:
    return db.query(Tester).filter(Tester.email == email).first()


def get_tester_by_google_id(db: Session, google_id: str) -> Tester | None:
    return db.query(Tester).filter(Tester.google_id == google_id).first()


def register_tester(db: Session, tester_data: TesterCreate) -> Tester:
    existing_tester = get_tester_by_email(db, tester_data.email)
    if existing_tester:
        raise ValueError("A tester with this email already exists.")

    new_tester = Tester(
        email=tester_data.email,
        first_name=tester_data.first_name,
        last_name=tester_data.last_name,
        password_hash=hash_password(tester_data.password),
        auth_provider="local",
        email_verified=False,
    )

    db.add(new_tester)
    db.commit()
    db.refresh(new_tester)

    return new_tester


def authenticate_tester(db: Session, credentials: LoginRequest) -> Tester:
    tester = get_tester_by_email(db, credentials.email)

    if not tester:
        raise ValueError("Invalid credentials.")

    if not tester.password_hash:
        raise ValueError("This account uses Google sign-in.")

    if not verify_password(credentials.password, tester.password_hash):
        raise ValueError("Invalid credentials.")

    return tester


def register_or_login_google_tester(
    db: Session,
    *,
    google_id: str,
    email: str,
    first_name: str | None,
    last_name: str | None,
    avatar_url: str | None,
    email_verified: bool,
) -> Tester:
    # 1. Existing Google-linked account
    tester = get_tester_by_google_id(db, google_id)
    if tester:
        return tester

    # 2. Existing account with same email -> link Google
    tester = get_tester_by_email(db, email)
    if tester:
        tester.google_id = google_id
        tester.avatar_url = avatar_url
        tester.email_verified = email_verified or tester.email_verified

        if not tester.first_name and first_name:
            tester.first_name = first_name

        if not tester.last_name and last_name:
            tester.last_name = last_name

        # Keep local if password exists, otherwise mark as google
        if not tester.password_hash:
            tester.auth_provider = "google"

        db.commit()
        db.refresh(tester)
        return tester

    # 3. Create brand new Google user
    tester = Tester(
        email=email,
        first_name=first_name,
        last_name=last_name,
        password_hash=None,
        avatar_url=avatar_url,
        auth_provider="google",
        google_id=google_id,
        email_verified=email_verified,
    )

    db.add(tester)
    db.commit()
    db.refresh(tester)
    return tester


def create_token_response(tester: Tester) -> TokenResponse:
    access_token = create_access_token(
        data={
            "sub": str(tester.id),
            "email": tester.email,
            "first_name": tester.first_name,
            "last_name": tester.last_name,
        }
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )