import uuid
from datetime import timezone
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.services.token import token_service
from app.repositories.user import user_repo
from app.repositories.session import session_repo
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def get_current_user(
    db: AsyncSession = Depends(get_db),
    token: str = Depends(oauth2_scheme),
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = token_service.decode_token(token)
    if payload is None or payload.get("type") != "access":
        raise credentials_exception

    user_id_str = payload.get("sub")
    if user_id_str is None:
        raise credentials_exception

    try:
        user_id = uuid.UUID(str(user_id_str))
    except (ValueError, TypeError):
        raise credentials_exception

    user = await user_repo.get(db, id=user_id)
    if user is None:
        raise credentials_exception

    if not user.is_active or user.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account is inactive or deleted",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Validate session revocation if token is bound to a session
    sid_str = payload.get("sid")
    if sid_str:
        try:
            session_id = uuid.UUID(str(sid_str))
        except (ValueError, TypeError):
            raise credentials_exception
        session = await session_repo.get_active_by_id(db, session_id=session_id)
        if not session or session.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session has been revoked",
                headers={"WWW-Authenticate": "Bearer"},
            )

    # Reject tokens issued prior to a password change/reset
    if user.password_changed_at is not None and payload.get("iat") is not None:
        pwd_ts = (
            user.password_changed_at.replace(tzinfo=timezone.utc).timestamp()
            if user.password_changed_at.tzinfo is None
            else user.password_changed_at.timestamp()
        )
        if int(payload["iat"]) < int(pwd_ts):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token invalidated by password change",
                headers={"WWW-Authenticate": "Bearer"},
            )

    return user
