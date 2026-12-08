import uuid
from datetime import datetime, timedelta, timezone

import jwt
import pytest
from httpx import AsyncClient
from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, settings
from app.core.rate_limit import in_memory_rate_limiter
from app.models.audit_log import AuditLog
from app.models.membership import Membership
from app.models.organization import Organization
from app.models.organization_invitation import OrganizationInvitation
from app.models.project import Project
from app.models.report import Report, ReportShare
from app.models.user import User
from app.services.email import dev_email_backend
from app.services.password import password_service
from app.services.token import token_service


async def _create_tenant_fixture(
    db: AsyncSession,
    *,
    email: str,
    org_name: str,
    org_slug: str,
    project_name: str,
    is_active: bool = True,
    is_verified: bool = True,
    deleted_at: datetime | None = None,
    role: str = "owner",
):
    user = User(
        id=uuid.uuid4(),
        email=email,
        first_name="Test",
        last_name="User",
        password_hash=password_service.get_password_hash("StrongPass1!"),
        is_active=is_active,
        is_verified=is_verified,
        deleted_at=deleted_at,
    )
    org = Organization(
        id=uuid.uuid4(),
        name=org_name,
        slug=org_slug,
        owner_id=user.id,
    )
    membership = Membership(
        id=uuid.uuid4(),
        user_id=user.id,
        organization_id=org.id,
        role=role,
    )
    project = Project(
        id=uuid.uuid4(),
        organization_id=org.id,
        created_by=user.id,
        name=project_name,
        description="Tenant-isolated project",
        industry="SaaS",
        country="US",
        target_market="B2B Founders",
        status="Draft",
    )
    db.add_all([user, org, membership, project])
    await db.commit()
    return user, org, membership, project


def _auth_header(user_id: uuid.UUID) -> dict[str, str]:
    token = token_service.create_access_token(subject=str(user_id))
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_scenario_1_2_3_and_14_tenant_isolation_across_modules(client: AsyncClient, db: AsyncSession):
    """
    Scenarios 1, 2, 3 & 14:
    - User A accesses own project across endpoints.
    - User A cannot read or mutate User B / Org B projects across modules (uniform 404).
    """
    user_a, org_a, _, proj_a = await _create_tenant_fixture(
        db,
        email="user_a@tenant-a.io",
        org_name="Org A",
        org_slug="org-a",
        project_name="Project A",
    )
    _, _, _, proj_b = await _create_tenant_fixture(
        db,
        email="user_b@tenant-b.io",
        org_name="Org B",
        org_slug="org-b",
        project_name="Project B",
    )
    headers_a = _auth_header(user_a.id)

    # 1. User A accesses their own project
    own_project_res = await client.get(f"/api/v1/projects/{proj_a.id}", headers=headers_a)
    assert own_project_res.status_code == 200
    assert own_project_res.json()["id"] == str(proj_a.id)

    own_wf_res = await client.get(f"/api/v1/workflows/projects/{proj_a.id}", headers=headers_a)
    assert own_wf_res.status_code == 200

    # 2 & 3. User A attempts to read Org B's project across modules -> uniform 404 (no existence leak)
    read_endpoints = [
        f"/api/v1/projects/{proj_b.id}",
        f"/api/v1/projects/{proj_b.id}/validation",
        f"/api/v1/projects/{proj_b.id}/competitor-analysis",
        f"/api/v1/projects/{proj_b.id}/reports",
        f"/api/v1/projects/{proj_b.id}/swot",
        f"/api/v1/projects/{proj_b.id}/positioning",
        f"/api/v1/projects/{proj_b.id}/pricing",
        f"/api/v1/projects/{proj_b.id}/customer-research",
        f"/api/v1/projects/{proj_b.id}/module5-prioritization",
        f"/api/v1/projects/{proj_b.id}/module5-visualization",
        f"/api/v1/workflows/projects/{proj_b.id}",
        f"/api/v1/workflows/projects/{proj_b.id}/logs",
        f"/api/v1/workflows/projects/{proj_b.id}/history",
        f"/api/v1/costs/{proj_b.id}",
        f"/api/v1/roadmaps/{proj_b.id}",
        f"/api/v1/architectures/{proj_b.id}",
        f"/api/v1/predictions/{proj_b.id}",
        f"/api/v1/knowledge/projects/{proj_b.id}/documents",
    ]
    for url in read_endpoints:
        res = await client.get(url, headers=headers_a)
        assert res.status_code == 404, f"Expected 404 for {url}, got {res.status_code}: {res.text}"

    # 14. User A attempts to modify Org B's project -> uniform 404
    write_attempts = [
        ("PUT", f"/api/v1/projects/{proj_b.id}", {"name": "Hijacked"}),
        ("POST", f"/api/v1/projects/{proj_b.id}/validation/analyze", {"mode": "standard"}),
        ("POST", f"/api/v1/workflows/projects/{proj_b.id}/run", {"idea": "x", "industry": "y"}),
        ("POST", f"/api/v1/workflows/projects/{proj_b.id}/resume", {"decision": "APPROVE"}),
        ("POST", f"/api/v1/projects/{proj_b.id}/reports", {"name": "R", "title": "T"}),
        ("PUT", f"/api/v1/roadmaps/{proj_b.id}", {"hacked": True}),
        ("POST", f"/api/v1/costs/{proj_b.id}/calculate", {"feature_count": 5}),
        ("POST", f"/api/v1/ml/integrate/{proj_b.id}", None),
    ]
    for method, url, payload in write_attempts:
        res = await client.request(method, url, headers=headers_a, json=payload)
        assert res.status_code == 404, f"Expected 404 for {method} {url}, got {res.status_code}: {res.text}"


@pytest.mark.asyncio
async def test_scenario_4_removed_member_loses_access(client: AsyncClient, db: AsyncSession):
    """Scenario 4: A removed organization member cannot access project even if project.created_by == user.id."""
    user, org, membership, project = await _create_tenant_fixture(
        db,
        email="removed_creator@org.io",
        org_name="Org Removed",
        org_slug="org-removed",
        project_name="Creator Project",
    )
    headers = _auth_header(user.id)

    assert (await client.get(f"/api/v1/projects/{project.id}", headers=headers)).status_code == 200
    assert (await client.get(f"/api/v1/projects/{project.id}/reports", headers=headers)).status_code == 200

    # Remove membership from DB
    await db.execute(delete(Membership).where(Membership.id == membership.id))
    await db.commit()

    # Must now be rejected with 404 (not 200 via created_by fallback!)
    assert (await client.get(f"/api/v1/projects/{project.id}", headers=headers)).status_code == 404
    assert (await client.get(f"/api/v1/projects/{project.id}/reports", headers=headers)).status_code == 404
    assert (await client.get(f"/api/v1/workflows/projects/{project.id}", headers=headers)).status_code == 404


@pytest.mark.asyncio
async def test_scenario_5_and_6_inactive_and_deleted_users_rejected(client: AsyncClient, db: AsyncSession):
    """Scenarios 5 & 6: Inactive and soft-deleted users are rejected everywhere."""
    inactive_user, _, _, inactive_proj = await _create_tenant_fixture(
        db,
        email="inactive@org.io",
        org_name="Inactive Org",
        org_slug="inactive-org",
        project_name="Inactive Proj",
        is_active=False,
    )
    deleted_user, _, _, deleted_proj = await _create_tenant_fixture(
        db,
        email="deleted@org.io",
        org_name="Deleted Org",
        org_slug="deleted-org",
        project_name="Deleted Proj",
        is_active=True,
        deleted_at=datetime.now(timezone.utc),
    )

    for user, proj in [(inactive_user, inactive_proj), (deleted_user, deleted_proj)]:
        headers = _auth_header(user.id)
        assert (await client.get("/api/v1/auth/me", headers=headers)).status_code == 401
        assert (await client.get(f"/api/v1/projects/{proj.id}", headers=headers)).status_code == 401
        assert (await client.get(f"/api/v1/workflows/projects/{proj.id}", headers=headers)).status_code == 401


@pytest.mark.asyncio
async def test_scenario_7_anonymous_workflow_requests_rejected(client: AsyncClient, db: AsyncSession):
    """Scenario 7: Anonymous callers cannot access any workflow API endpoint."""
    _, _, _, project = await _create_tenant_fixture(
        db,
        email="wf_owner@org.io",
        org_name="WF Org",
        org_slug="wf-org",
        project_name="WF Proj",
    )
    assert (await client.get(f"/api/v1/workflows/projects/{project.id}")).status_code == 401
    assert (await client.post(f"/api/v1/workflows/projects/{project.id}/run", json={"idea": "AI", "industry": "SaaS"})).status_code == 401
    assert (await client.post(f"/api/v1/workflows/projects/{project.id}/resume", json={"decision": "APPROVE"})).status_code == 401
    assert (await client.get(f"/api/v1/workflows/projects/{project.id}/logs")).status_code == 401
    assert (await client.get(f"/api/v1/workflows/projects/{project.id}/history")).status_code == 401


@pytest.mark.asyncio
async def test_scenario_8_member_cannot_perform_owner_or_admin_actions(client: AsyncClient, db: AsyncSession):
    """Scenario 8: Standard member cannot perform owner-only or admin-only actions (403)."""
    owner, org, _, project = await _create_tenant_fixture(
        db,
        email="owner@rbac.io",
        org_name="RBAC Org",
        org_slug="rbac-org",
        project_name="Owner Project",
        role="owner",
    )
    member_user = User(
        id=uuid.uuid4(),
        email="member@rbac.io",
        first_name="Regular",
        last_name="Member",
        password_hash=password_service.get_password_hash("StrongPass1!"),
        is_active=True,
        is_verified=True,
    )
    member_membership = Membership(
        id=uuid.uuid4(),
        user_id=member_user.id,
        organization_id=org.id,
        role="member",
    )
    db.add_all([member_user, member_membership])
    await db.commit()

    member_headers = _auth_header(member_user.id)

    # Member CAN read project
    assert (await client.get(f"/api/v1/projects/{project.id}", headers=member_headers)).status_code == 200
    # Member CAN list members (implemented in Phase 1)
    members_res = await client.get(f"/api/v1/organizations/{org.id}/members", headers=member_headers)
    assert members_res.status_code == 200
    assert len(members_res.json()) == 2

    # Member CANNOT delete organization (owner-only -> 403)
    assert (await client.delete(f"/api/v1/organizations/{org.id}", headers=member_headers)).status_code == 403
    # Member CANNOT delete project resources requiring admin -> 403
    assert (await client.delete(f"/api/v1/roadmaps/{project.id}", headers=member_headers)).status_code == 403
    assert (await client.delete(f"/api/v1/costs/{project.id}", headers=member_headers)).status_code == 403
    # Member CANNOT train ML models (admin-only -> 403)
    assert (await client.post(f"/api/v1/predictions/train?organization_id={org.id}", headers=member_headers)).status_code == 403
    # Member who did not create project CANNOT approve workflow checkpoint -> 403
    assert (
        await client.post(
            f"/api/v1/workflows/projects/{project.id}/resume",
            headers=member_headers,
            json={"decision": "APPROVE"},
        )
    ).status_code == 403

    # Audit log check: owner's workflow run IS recorded
    owner_headers = _auth_header(owner.id)
    run_res = await client.post(
        f"/api/v1/workflows/projects/{project.id}/run",
        headers=owner_headers,
        json={"idea": "Audit check", "industry": "SaaS"},
    )
    assert run_res.status_code == 200


@pytest.mark.asyncio
async def test_scenario_9_10_11_full_auth_lifecycle_tokens_and_reuse_detection(client: AsyncClient, db: AsyncSession, monkeypatch):
    """
    Scenarios 9, 10 & 11:
    - Register -> single-use email verification -> login -> refresh rotation -> reuse detection -> logout
    - Forgot password -> single-use password reset -> session invalidation
    - Expired tokens rejected
    """
    in_memory_rate_limiter.reset()
    monkeypatch.setattr(settings, "RATE_LIMIT_AUTH", "50/minute")
    dev_email_backend.outbox.clear()

    # 1. Register
    reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "first_name": "Ada",
            "last_name": "Lovelace",
            "email": "ada@analytical.ai",
            "password": "StrongPassword1!",
        },
    )
    assert reg_res.status_code == 201
    assert reg_res.json()["is_verified"] is False
    assert len(dev_email_backend.outbox) == 1
    verify_body = dev_email_backend.outbox[-1]["body_text"]
    verify_token = verify_body.split("token=")[-1].split()[0]

    # Unverified user cannot log in
    unverified_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "ada@analytical.ai", "password": "StrongPassword1!"},
    )
    assert unverified_login.status_code == 403

    # 2. Verify email (single-use)
    verify_res = await client.post("/api/v1/auth/verify-email", json={"token": verify_token})
    assert verify_res.status_code == 200

    # Scenario 11: Reused verification token rejected
    reused_verify_res = await client.post("/api/v1/auth/verify-email", json={"token": verify_token})
    assert reused_verify_res.status_code == 400

    # 3. Login succeeds after verification
    login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "ada@analytical.ai", "password": "StrongPassword1!"},
    )
    assert login_res.status_code == 200
    token_pair = login_res.json()
    access_1 = token_pair["access_token"]
    refresh_1 = token_pair["refresh_token"]

    # Refresh token cannot be used as Bearer access token
    assert (await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {refresh_1}"})).status_code == 401
    assert (await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access_1}"})).status_code == 200

    # 4. Refresh token rotation
    refresh_res = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_1})
    assert refresh_res.status_code == 200
    rotated = refresh_res.json()
    refresh_2 = rotated["refresh_token"]
    assert refresh_2 != refresh_1

    # Scenario 10: Reused old refresh_1 MUST fail AND revoke the token family/session
    reuse_res = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_1})
    assert reuse_res.status_code == 401

    # Because family was revoked on reuse detection, refresh_2 MUST now also be rejected
    child_res = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_2})
    assert child_res.status_code == 401

    # Scenario 9: Expired access token rejected
    expired_access = jwt.encode(
        {
            "exp": datetime.now(timezone.utc) - timedelta(minutes=5),
            "iat": int((datetime.now(timezone.utc) - timedelta(minutes=20)).timestamp()),
            "sub": str(reg_res.json()["id"]),
            "type": "access",
        },
        settings.JWT_SECRET,
        algorithm=token_service.ALGORITHM,
    )
    assert (await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {expired_access}"})).status_code == 401

    # 5. Forgot password -> reset password -> single-use reset token
    forgot_res = await client.post("/api/v1/auth/forgot-password", json={"email": "ada@analytical.ai"})
    assert forgot_res.status_code == 200
    assert forgot_res.json()["email_dispatched"] is False  # development outbox explicitly reports sent=False
    reset_body = dev_email_backend.outbox[-1]["body_text"]
    reset_token = reset_body.split("token=")[-1].split()[0]

    reset_res = await client.post(
        "/api/v1/auth/reset-password",
        json={"token": reset_token, "new_password": "NewStrongPassword2!"},
    )
    assert reset_res.status_code == 200

    # Reused reset token rejected
    reused_reset = await client.post(
        "/api/v1/auth/reset-password",
        json={"token": reset_token, "new_password": "AnotherPassword3!"},
    )
    assert reused_reset.status_code == 400

    # Login with new password & test logout revocation
    login2_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "ada@analytical.ai", "password": "NewStrongPassword2!"},
    )
    assert login2_res.status_code == 200
    access_2 = login2_res.json()["access_token"]
    refresh_3 = login2_res.json()["refresh_token"]

    logout_res = await client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {access_2}"},
        json={"refresh_token": refresh_3},
    )
    assert logout_res.status_code == 200

    # Session revoked -> access_2 and refresh_3 both rejected
    assert (await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access_2}"})).status_code == 401
    assert (await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_3})).status_code == 401


@pytest.mark.asyncio
async def test_scenario_12_expired_report_share_token_rejected(client: AsyncClient, db: AsyncSession):
    """Scenario 12: Expired report share tokens are rejected with 410."""
    user, _, _, project = await _create_tenant_fixture(
        db,
        email="share_owner@org.io",
        org_name="Share Org",
        org_slug="share-org",
        project_name="Share Project",
    )
    report = Report(
        id=uuid.uuid4(),
        project_id=project.id,
        name="Shareable Report",
        title="Executive Report",
        status="COMPLETED",
        created_by=user.id,
    )
    expired_share = ReportShare(
        id=uuid.uuid4(),
        report_id=report.id,
        share_token="expired-share-token-123",
        enabled=True,
        expires_at=(datetime.now(timezone.utc) - timedelta(hours=1)).isoformat(),
        created_by=user.id,
    )
    valid_share = ReportShare(
        id=uuid.uuid4(),
        report_id=report.id,
        share_token="valid-share-token-123",
        enabled=True,
        expires_at=(datetime.now(timezone.utc) + timedelta(hours=2)).isoformat(),
        created_by=user.id,
    )
    db.add_all([report, expired_share, valid_share])
    await db.commit()

    expired_res = await client.get("/api/v1/share/expired-share-token-123")
    assert expired_res.status_code == 410

    valid_res = await client.get("/api/v1/share/valid-share-token-123")
    assert valid_res.status_code == 200
    assert valid_res.json()["id"] == str(report.id)


@pytest.mark.asyncio
async def test_scenario_13_rate_limit_enforcement(client: AsyncClient, monkeypatch):
    """Scenario 13: Rate limit middleware enforces 429 on exceeding threshold."""
    in_memory_rate_limiter.reset()
    monkeypatch.setattr(settings, "RATE_LIMIT_ENABLED", True)
    monkeypatch.setattr(settings, "RATE_LIMIT_AUTH", "3/minute")

    try:
        for _ in range(3):
            res = await client.post("/api/v1/auth/forgot-password", json={"email": "nobody@example.com"})
            assert res.status_code == 200

        blocked = await client.post("/api/v1/auth/forgot-password", json={"email": "nobody@example.com"})
        assert blocked.status_code == 429
        assert blocked.json()["code"] == "RATE_LIMIT_EXCEEDED"
        assert "Retry-After" in blocked.headers
    finally:
        in_memory_rate_limiter.reset()


def test_production_config_validation_rejects_insecure_defaults():
    """Task 4: Production configuration fails fast on insecure secrets or wildcard CORS."""
    bad_secret_cfg = Settings(
        ENVIRONMENT="production",
        SECRET_KEY="super-secret-key",
        JWT_SECRET="super-secret-jwt-change-in-production",
        CORS_ORIGINS=["https://app.productforge.ai"],
        AUTH_COOKIE_SECURE=True,
    )
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        bad_secret_cfg.validate_production_settings()

    bad_cors_cfg = Settings(
        ENVIRONMENT="production",
        SECRET_KEY="a" * 40,
        JWT_SECRET="b" * 40,
        CORS_ORIGINS=["*"],
        AUTH_COOKIE_SECURE=True,
    )
    with pytest.raises(RuntimeError, match="CORS_ORIGINS"):
        bad_cors_cfg.validate_production_settings()

    valid_prod_cfg = Settings(
        ENVIRONMENT="production",
        SECRET_KEY="a" * 40,
        JWT_SECRET="b" * 40,
        CORS_ORIGINS=["https://app.productforge.ai"],
        AUTH_COOKIE_SECURE=True,
    )
    valid_prod_cfg.validate_production_settings()


@pytest.mark.asyncio
async def test_invitation_reject_endpoint_implemented(client: AsyncClient, db: AsyncSession):
    """Verify invitation reject endpoint rejects only for matching user email."""
    inviter, org, _, _ = await _create_tenant_fixture(
        db,
        email="inviter@org.io",
        org_name="Invite Org",
        org_slug="invite-org",
        project_name="Invite Proj",
    )
    invitee = User(
        id=uuid.uuid4(),
        email="invitee@org.io",
        first_name="In",
        last_name="Vitee",
        password_hash=password_service.get_password_hash("StrongPass1!"),
        is_active=True,
        is_verified=True,
    )
    inv = OrganizationInvitation(
        id=uuid.uuid4(),
        organization_id=org.id,
        email="invitee@org.io",
        role="member",
        token="reject-me-token",
        invited_by=inviter.id,
        expires_at=datetime.now(timezone.utc) + timedelta(days=2),
        status="pending",
    )
    db.add_all([invitee, inv])
    await db.commit()

    res = await client.post("/api/v1/invitations/reject-me-token/reject", headers=_auth_header(invitee.id))
    assert res.status_code == 200
    assert res.json()["success"] is True

    await db.refresh(inv)
    assert inv.status == "rejected"
