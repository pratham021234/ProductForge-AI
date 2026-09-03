import logging

logger = logging.getLogger(__name__)

class EmailVerificationService:
    @staticmethod
    async def send_verification_email(email: str, token: str):
        # In a real system, use an SMTP client or service like SendGrid
        logger.info(f"MOCK EMAIL: Sending verification to {email}. Token: {token}")

    @staticmethod
    async def send_password_reset_email(email: str, token: str):
        logger.info(f"MOCK EMAIL: Sending password reset to {email}. Token: {token}")

email_service = EmailVerificationService()
