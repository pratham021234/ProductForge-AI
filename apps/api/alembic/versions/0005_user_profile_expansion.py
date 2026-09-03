"""user_profile_expansion

Revision ID: 0005_user_profile_expansion
Revises: 0004_projects_expansion
Create Date: 2026-08-19 18:28:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0005_user_profile_expansion'
down_revision = '0004_projects_expansion'
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.add_column('users', sa.Column('display_name', sa.String(), nullable=True))
    op.add_column('users', sa.Column('bio', sa.String(), nullable=True))
    
    # avatar_url might already exist from 0001_initial but might have been dropped or ignored. 
    # Let's ensure it exists safely using raw SQL if not exists
    conn = op.get_bind()
    result = conn.execute(sa.text("SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='avatar_url'")).fetchone()
    if not result:
        op.add_column('users', sa.Column('avatar_url', sa.String(), nullable=True))
        
    op.add_column('users', sa.Column('job_title', sa.String(), nullable=True))
    op.add_column('users', sa.Column('company', sa.String(), nullable=True))
    op.add_column('users', sa.Column('website', sa.String(), nullable=True))
    op.add_column('users', sa.Column('location', sa.String(), nullable=True))
    op.add_column('users', sa.Column('timezone', sa.String(), nullable=True))
    op.add_column('users', sa.Column('password_changed_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('users', sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('users', sa.Column('preferences', postgresql.JSONB(astext_type=sa.Text()), server_default='{"email_notifications": true, "marketing_emails": false, "product_updates": true, "security_alerts": true, "project_updates": true, "weekly_reports": true}', nullable=True))

def downgrade() -> None:
    op.drop_column('users', 'preferences')
    op.drop_column('users', 'deleted_at')
    op.drop_column('users', 'password_changed_at')
    op.drop_column('users', 'timezone')
    op.drop_column('users', 'location')
    op.drop_column('users', 'website')
    op.drop_column('users', 'company')
    op.drop_column('users', 'job_title')
    op.drop_column('users', 'bio')
    op.drop_column('users', 'display_name')
