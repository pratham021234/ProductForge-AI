"""mvp_foundation

Revision ID: 0024_mvp_foundation
Revises: 0023_research_insights
Create Date: 2026-08-21 17:53:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0024_mvp_foundation'
down_revision: Union[str, None] = '0023_research_insights'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # mvp_plans
    op.create_table(
        'mvp_plans',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('organization_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='draft'),
        sa.Column('version', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('created_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['created_by'], ['users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_mvp_plans_id'), 'mvp_plans', ['id'], unique=False)
    op.create_index(op.f('ix_mvp_plans_organization_id'), 'mvp_plans', ['organization_id'], unique=False)
    op.create_index(op.f('ix_mvp_plans_project_id'), 'mvp_plans', ['project_id'], unique=True)
    op.create_index(op.f('ix_mvp_plans_status'), 'mvp_plans', ['status'], unique=False)

    # feature_groups
    op.create_table(
        'feature_groups',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('mvp_plan_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('display_order', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['mvp_plan_id'], ['mvp_plans.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_feature_groups_id'), 'feature_groups', ['id'], unique=False)
    op.create_index(op.f('ix_feature_groups_mvp_plan_id'), 'feature_groups', ['mvp_plan_id'], unique=False)

    # mvp_features (canonical table name matching app/modules/mvp/models.py, avoiding collision with 0012 features)
    op.create_table(
        'mvp_features',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('group_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('mvp_plan_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_group_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('priority', sa.String(length=50), nullable=False, server_default='medium'),
        sa.Column('estimated_effort', sa.String(length=50), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('display_order', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['group_id'], ['feature_groups.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['feature_group_id'], ['feature_groups.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['mvp_plan_id'], ['mvp_plans.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_mvp_features_feature_group_id'), 'mvp_features', ['feature_group_id'], unique=False)
    op.create_index(op.f('ix_mvp_features_group_id'), 'mvp_features', ['group_id'], unique=False)
    op.create_index(op.f('ix_mvp_features_id'), 'mvp_features', ['id'], unique=False)
    op.create_index(op.f('ix_mvp_features_mvp_plan_id'), 'mvp_features', ['mvp_plan_id'], unique=False)


def downgrade() -> None:
    op.drop_table('mvp_features')
    op.drop_table('feature_groups')
    op.drop_table('mvp_plans')
