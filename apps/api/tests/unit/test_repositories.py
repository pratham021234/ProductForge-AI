import pytest
import uuid
from app.repositories.user import user_repo
from app.repositories.organization import organization_repo
from app.repositories.project import project_repo
from app.models.user import User

pytestmark = pytest.mark.asyncio

async def test_create_and_get_user(db):
    email = "test@example.com"
    user_in = {
        "email": email,
        "first_name": "Test",
        "last_name": "User",
        "password_hash": "securepassword",
        "is_active": True,
        "is_verified": False
    }
    user = await user_repo.create(db, obj_in=user_in)
    
    assert user.email == email
    assert user.id is not None
    
    fetched_user = await user_repo.get_by_email(db, email=email)
    assert fetched_user is not None
    assert fetched_user.id == user.id

async def test_create_organization(db):
    user = await user_repo.create(db, obj_in={
        "email": "owner@example.com",
        "first_name": "Owner",
        "last_name": "User",
        "password_hash": "pwd"
    })
    
    org_in = {
        "name": "Test Org",
        "slug": "test-org",
        "owner_id": user.id
    }
    org = await organization_repo.create(db, obj_in=org_in)
    
    assert org.slug == "test-org"
    assert org.owner_id == user.id

async def test_create_project(db):
    user = await user_repo.create(db, obj_in={
        "email": "p_owner@example.com",
        "first_name": "Project",
        "last_name": "Owner",
        "password_hash": "pwd"
    })
    org = await organization_repo.create(db, obj_in={
        "name": "Proj Org",
        "slug": "proj-org",
        "owner_id": user.id
    })
    
    proj_in = {
        "name": "Super Project",
        "organization_id": org.id,
        "created_by": user.id,
        "status": "draft",
        "is_archived": False
    }
    project = await project_repo.create(db, obj_in=proj_in)
    
    assert project.name == "Super Project"
    
    projects = await project_repo.get_multi_by_organization(db, organization_id=org.id)
    assert len(projects) == 1
    assert projects[0].id == project.id
