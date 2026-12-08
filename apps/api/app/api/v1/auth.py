from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.session import get_db
from app.dependencies.auth import get_current_user, oauth2_scheme
from app.models.user import User
from app.repositories.session import session_repo
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    VerifyEmailRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
)
from app.schemas.token import TokenResponse, RefreshRequest
from app.schemas.user import User as UserSchema
from app.services.auth import auth_service
from app.services.token import token_service

router = APIRouter(prefix="/auth", tags=["auth"])

REFRESH_COOKIE_NAME = "pf_refresh_token"


def _set_refresh_cookie(response: Response, refresh_token: str) -> None:
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path=f"{settings.API_V1_STR}/auth",
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path=f"{settings.API_V1_STR}/auth",
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )


@router.post("/register", response_model=UserSchema, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    return await auth_service.register(db, data=data)


@router.post("/verify-email")
async def verify_email(data: VerifyEmailRequest, db: AsyncSession = Depends(get_db)):
    return await auth_service.verify_email(db, data=data)


@router.post("/resend-verification")
async def resend_verification(data: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    return await auth_service.resend_verification(db, email=data.email)


@router.post("/login", response_model=TokenResponse)
async def login(
    request: Request,
    response: Response,
    data: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    tokens = await auth_service.login(
        db,
        data=data,
        ip_address=request.client.host if request.client else "unknown",
        user_agent=request.headers.get("user-agent", "unknown"),
    )
    _set_refresh_cookie(response, tokens.refresh_token)
    return tokens


@router.post("/refresh", response_model=TokenResponse)
async def refresh_tokens(
    request: Request,
    response: Response,
    data: Optional[RefreshRequest] = None,
    pf_refresh_token: Optional[str] = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
):
    raw_refresh = data.refresh_token if data and data.refresh_token else pf_refresh_token
    if not raw_refresh:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token required",
        )
    tokens = await auth_service.refresh(
        db,
        refresh_token_plain=raw_refresh,
        ip_address=request.client.host if request.client else "unknown",
        user_agent=request.headers.get("user-agent", "unknown"),
    )
    _set_refresh_cookie(response, tokens.refresh_token)
    return tokens


@router.post("/logout")
async def logout(
    response: Response,
    data: Optional[RefreshRequest] = None,
    pf_refresh_token: Optional[str] = Cookie(default=None),
    token: str = Depends(oauth2_scheme),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    payload = token_service.decode_token(token) or {}
    sid_str = payload.get("sid")
    session_id = UUID(sid_str) if sid_str else None
    raw_refresh = data.refresh_token if data and data.refresh_token else pf_refresh_token
    res = await auth_service.logout(
        db,
        user=current_user,
        refresh_token_plain=raw_refresh,
        session_id=session_id,
    )
    _clear_refresh_cookie(response)
    return res


@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    return await auth_service.forgot_password(db, data=data)


@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    return await auth_service.reset_password(db, data=data)


@router.get("/me", response_model=UserSchema)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.get("/sessions")
async def list_sessions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    sessions = await session_repo.get_active_for_user(db, user_id=current_user.id)
    return [
        {
            "id": str(s.id),
            "ip_address": s.ip_address,
            "user_agent": s.user_agent,
            "last_activity_at": s.last_activity_at,
            "created_at": s.created_at,
        }
        for s in sessions
    ]


@router.delete("/sessions/{session_id}")
async def revoke_session(
    session_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    session = await session_repo.get_active_by_id(db, session_id=session_id)
    if not session or session.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    await session_repo.revoke_session(db, session_id=session_id)
    from app.repositories.refresh_token import refresh_token_repo
    await refresh_token_repo.revoke_by_session(db, session_id=session_id)
    await db.commit()
    return {"message": "Session revoked"}
