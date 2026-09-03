"""projects_expansion

Revision ID: 0004_projects_expansion
Revises: 0003_org_invitations
Create Date: 2026-08-19 18:20:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0004_projects_expansion'
down_revision = '0003_org_invitations'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # Rename archived to is_archived
    op.alter_column('projects', 'archived', new_column_name='is_archived')
    
    # Add new columns
    op.add_column('projects', sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('projects', sa.Column('updated_by', postgresql.UUID(as_uuid=True), nullable=True))
    
    # Add Foreign Key for updated_by
    op.create_foreign_key(None, 'projects', 'users', ['updated_by'], ['id'], ondelete='SET NULL')
    
    # Add indexes for efficient querying
    op.create_index(op.f('ix_projects_industry'), 'projects', ['industry'], unique=False)
    op.create_index(op.f('ix_projects_country'), 'projects', ['country'], unique=False)
    op.create_index(op.f('ix_projects_status'), 'projects', ['status'], unique=False)
    op.create_index(op.f('ix_projects_is_archived'), 'projects', ['is_archived'], unique=False)
    op.create_index(op.f('ix_projects_organization_id'), 'projects', ['organization_id'], unique=False)

def downgrade() -> None:
    op.drop_index(op.f('ix_projects_organization_id'), table_name='projects')
    op.drop_index(op.f('ix_projects_is_archived'), table_name='projects')
    op.drop_index(op.f('ix_projects_status'), table_name='projects')
    op.drop_index(op.f('ix_projects_country'), table_name='projects')
    op.drop_index(op.f('ix_projects_industry'), table_name='projects')
    
    op.drop_constraint(None, 'projects', type_='foreignkey')
    op.drop_column('projects', 'updated_by')
    op.drop_column('projects', 'deleted_at')
    
    op.alter_column('projects', 'is_archived', new_column_name='archived')
