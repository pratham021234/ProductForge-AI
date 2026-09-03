import pytest
import pytest_asyncio
import uuid
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.dialects.postgresql import JSONB, ARRAY
from app.db.base_class import Base
from app.main import app
from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.api.dependencies import get_current_active_user
from app.services.token import TokenService
from app.models.user import User
from app.models.organization import Organization
from app.models.membership import Membership

# Teach SQLite how to compile PostgreSQL JSONB and ARRAY types during tests
@compiles(JSONB, "sqlite")
def compile_jsonb_sqlite(type_, compiler, **kw):
    return "JSON"

@compiles(ARRAY, "sqlite")
def compile_array_sqlite(type_, compiler, **kw):
    return "JSON"

# Use in-memory SQLite for tests
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

engine = create_async_engine(TEST_DATABASE_URL, echo=False, future=True)
TestingSessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False, autoflush=False)

@pytest_asyncio.fixture(scope="function")
async def db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        yield session
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest_asyncio.fixture(scope="function")
async def db_session(db: AsyncSession):
    yield db

@pytest_asyncio.fixture(scope="function")
async def test_user(db: AsyncSession):
    user_id = uuid.UUID("00000000-0000-0000-0000-000000000001")
    user = User(
        id=user_id,
        email="test_user@productforge.ai",
        first_name="Test",
        last_name="User",
        password_hash="test_hashed_pwd",
        is_active=True
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

@pytest_asyncio.fixture(scope="function")
async def test_organization(db: AsyncSession, test_user: User):
    org_id = uuid.UUID("00000000-0000-0000-0000-000000000002")
    org = Organization(
        id=org_id,
        name="Test Org",
        slug="test-org",
        owner_id=test_user.id
    )
    membership = Membership(
        user_id=test_user.id,
        organization_id=org_id,
        role="owner"
    )
    db.add(org)
    db.add(membership)
    await db.commit()
    await db.refresh(org)
    return org

@pytest_asyncio.fixture(scope="function")
async def client(db: AsyncSession):
    async def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

@pytest_asyncio.fixture(scope="function")
async def authenticated_client(db: AsyncSession, test_user: User):
    async def override_get_db():
        yield db

    async def override_current_user():
        return test_user

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = override_current_user
    app.dependency_overrides[get_current_active_user] = override_current_user

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

@pytest.fixture
def token_headers():
    test_user_id = str(uuid.UUID("00000000-0000-0000-0000-000000000001"))
    token = TokenService.create_access_token(subject=test_user_id)
    return {"Authorization": f"Bearer {token}"}

@pytest_asyncio.fixture(scope="function")
async def authorized_client(authenticated_client: AsyncClient):
    yield authenticated_client

@pytest_asyncio.fixture(scope="function")
async def async_client(client: AsyncClient):
    yield client

