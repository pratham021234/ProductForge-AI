import asyncio
import logging
from app.db.session import AsyncSessionLocal
from app.core.config import settings
from app.models.user import User
from app.models.organization import Organization
from app.models.membership import Membership
from app.models.project import Project
from app.repositories.user import user_repo
from app.repositories.organization import organization_repo
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def seed_data():
    logger.info("Starting database seeding...")
    async with AsyncSessionLocal() as db:
        # 1. Default User
        user = await user_repo.get_by_email(db, email="admin@productforge.ai")
        if not user:
            logger.info("Creating default admin user...")
            user = await user_repo.create(db, obj_in={
                "email": "admin@productforge.ai",
                "username": "admin",
                "full_name": "System Admin",
                "hashed_password": "hashed_secret_password",  # Placeholder
                "is_active": True,
                "is_verified": True
            })
        else:
            logger.info("Admin user already exists.")

        # 2. Default Organization
        org = await organization_repo.get_by_slug(db, slug="default-org")
        if not org:
            logger.info("Creating default organization...")
            org = await organization_repo.create(db, obj_in={
                "name": "Default Organization",
                "slug": "default-org",
                "owner_id": user.id
            })
        else:
            logger.info("Default organization already exists.")

        # 3. Default Membership
        membership = await membership_repo.get_by_user_and_org(db, user_id=user.id, organization_id=org.id)
        if not membership:
            logger.info("Creating default membership...")
            await membership_repo.create(db, obj_in={
                "user_id": user.id,
                "organization_id": org.id,
                "role": "owner",
                "invited_by": user.id
            })
        
        # 4. Default Project
        projects = await project_repo.get_multi_by_organization(db, organization_id=org.id)
        if not projects:
            logger.info("Creating default project...")
            await project_repo.create(db, obj_in={
                "organization_id": org.id,
                "created_by": user.id,
                "name": "Demo Project",
                "description": "Initial demo project for ProductForge AI",
                "status": "active"
            })
        else:
            logger.info("Default project already exists.")
            
    logger.info("Seeding complete.")

if __name__ == "__main__":
    asyncio.run(seed_data())
