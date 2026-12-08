from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.db.session import get_db
from app.models.report import Report, ReportShare
from app.modules.reports.schemas import ReportResponse

router = APIRouter(prefix="/share", tags=["public_reports"])


@router.get("/{share_token}", response_model=ReportResponse)
async def get_shared_report(share_token: str, db: AsyncSession = Depends(get_db)):
    """Retrieve a report via a public share token, enforcing expiration."""
    stmt = select(ReportShare).where(
        ReportShare.share_token == share_token,
        ReportShare.enabled.is_(True),
    )
    result = await db.execute(stmt)
    share = result.scalars().first()

    if not share:
        raise HTTPException(status_code=404, detail="This share link is invalid or has been revoked.")

    if share.expires_at:
        try:
            expires_dt = datetime.fromisoformat(share.expires_at.replace("Z", "+00:00"))
            if expires_dt.tzinfo is None:
                expires_dt = expires_dt.replace(tzinfo=timezone.utc)
            if expires_dt <= datetime.now(timezone.utc):
                raise HTTPException(status_code=410, detail="This share link has expired.")
        except ValueError:
            raise HTTPException(status_code=410, detail="This share link has an invalid expiration.")

    stmt = select(Report).options(
        selectinload(Report.executive_analysis)
    ).where(Report.id == share.report_id)
    result = await db.execute(stmt)
    report = result.scalars().first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    return report
