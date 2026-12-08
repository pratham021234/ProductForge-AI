import asyncio
import logging
import smtplib
from dataclasses import dataclass
from email.message import EmailMessage
from typing import List, Protocol

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class EmailDeliveryResult:
    sent: bool
    backend: str
    recipient: str
    detail: str


class EmailBackend(Protocol):
    async def send(self, *, to_email: str, subject: str, body_text: str, body_html: str | None = None) -> EmailDeliveryResult:
        ...


class DevelopmentEmailBackend:
    """
    Development email adapter.
    Records delivery metadata into an in-memory dev outbox without leaking token
    secrets to application logs, and explicitly marks `sent=False` so callers never
    falsely report that an external email was dispatched.
    """

    def __init__(self) -> None:
        self.outbox: List[dict] = []

    async def send(self, *, to_email: str, subject: str, body_text: str, body_html: str | None = None) -> EmailDeliveryResult:
        self.outbox.append({
            "to": to_email,
            "subject": subject,
            "body_text": body_text,
            "body_html": body_html,
        })
        logger.info("Email queued in development outbox for recipient %s (subject=%r); external SMTP not enabled.", to_email, subject)
        return EmailDeliveryResult(
            sent=False,
            backend="development_outbox",
            recipient=to_email,
            detail="Email captured in development outbox; external delivery disabled.",
        )


class SMTPEmailBackend:
    """Production SMTP email adapter."""

    def _send_sync(self, msg: EmailMessage) -> None:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            if settings.SMTP_USE_TLS:
                server.starttls()
            if settings.SMTP_USERNAME:
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.send_message(msg)

    async def send(self, *, to_email: str, subject: str, body_text: str, body_html: str | None = None) -> EmailDeliveryResult:
        if not settings.SMTP_HOST:
            raise RuntimeError("SMTP_HOST is not configured for SMTPEmailBackend.")

        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = settings.EMAIL_FROM
        msg["To"] = to_email
        msg.set_content(body_text)
        if body_html:
            msg.add_alternative(body_html, subtype="html")

        await asyncio.to_thread(self._send_sync, msg)
        logger.info("Email dispatched via SMTP to %s (subject=%r).", to_email, subject)
        return EmailDeliveryResult(
            sent=True,
            backend="smtp",
            recipient=to_email,
            detail="Email dispatched via SMTP.",
        )


def get_email_backend() -> EmailBackend:
    if settings.EMAIL_BACKEND.strip().lower() == "smtp":
        return SMTPEmailBackend()
    return dev_email_backend


dev_email_backend = DevelopmentEmailBackend()


class EmailService:
    def __init__(self, backend: EmailBackend | None = None) -> None:
        self._backend = backend

    @property
    def backend(self) -> EmailBackend:
        return self._backend or get_email_backend()

    async def send_verification_email(self, email: str, token: str) -> EmailDeliveryResult:
        verify_url = f"{settings.FRONTEND_URL.rstrip('/')}/auth/verify-email?token={token}"
        subject = "Verify your ProductForge AI email address"
        body_text = (
            "Welcome to ProductForge AI.\n\n"
            f"Please verify your email address by visiting:\n{verify_url}\n\n"
            f"This link expires in {settings.EMAIL_VERIFICATION_EXPIRE_HOURS} hours."
        )
        return await self.backend.send(to_email=email, subject=subject, body_text=body_text)

    async def send_password_reset_email(self, email: str, token: str) -> EmailDeliveryResult:
        reset_url = f"{settings.FRONTEND_URL.rstrip('/')}/auth/reset-password?token={token}"
        subject = "Reset your ProductForge AI password"
        body_text = (
            "A password reset was requested for your ProductForge AI account.\n\n"
            f"Reset your password here:\n{reset_url}\n\n"
            f"This link expires in {settings.PASSWORD_RESET_EXPIRE_MINUTES} minutes. "
            "If you did not request this, you can safely ignore this email."
        )
        return await self.backend.send(to_email=email, subject=subject, body_text=body_text)

    async def send_invitation_email(self, email: str, organization_name: str, token: str) -> EmailDeliveryResult:
        invite_url = f"{settings.FRONTEND_URL.rstrip('/')}/invitations/{token}"
        subject = f"You are invited to join {organization_name} on ProductForge AI"
        body_text = (
            f"You have been invited to collaborate in {organization_name}.\n\n"
            f"Accept or decline the invitation:\n{invite_url}\n"
        )
        return await self.backend.send(to_email=email, subject=subject, body_text=body_text)


EmailVerificationService = EmailService
email_service = EmailService()
