"""module5_mvp

Revision ID: 0030_module5_mvp
Revises: 0029_prd_generator
Create Date: 2026-08-21 18:18:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0030_module5_mvp'
down_revision: Union[str, None] = '0029_prd_generator'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module5_mvp_plans
    op.create_table(
        'module5_mvp_plans',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='draft'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_mvp_plans_id'), 'module5_mvp_plans', ['id'], unique=False)
    op.create_index(op.f('ix_module5_mvp_plans_project_id'), 'module5_mvp_plans', ['project_id'], unique=False)

    # module5_feature_candidates
    op.create_table(
        'module5_feature_candidates',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('mvp_plan_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('category', sa.String(length=100), nullable=True),
        sa.Column('source', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['mvp_plan_id'], ['module5_mvp_plans.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_feature_candidates_id'), 'module5_feature_candidates', ['id'], unique=False)
    op.create_index(op.f('ix_module5_feature_candidates_mvp_plan_id'), 'module5_feature_candidates', ['mvp_plan_id'], unique=False)

    # module5_mvp_feature_priorities (matching app/modules/module5_mvp/models.py, avoiding collision with 0032)
    op.create_table(
        'module5_mvp_feature_priorities',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_candidate_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('rice_score', sa.Float(), nullable=True),
        sa.Column('ice_score', sa.Float(), nullable=True),
        sa.Column('moscow_category', sa.String(length=50), nullable=True),
        sa.Column('priority_rank', sa.Integer(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['feature_candidate_id'], ['module5_feature_candidates.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_mvp_feature_priorities_id'), 'module5_mvp_feature_priorities', ['id'], unique=False)
    op.create_index(op.f('ix_module5_mvp_feature_priorities_feature_candidate_id'), 'module5_mvp_feature_priorities', ['feature_candidate_id'], unique=True)


def downgrade() -> None:
    op.drop_table('module5_mvp_feature_priorities')
    op.drop_table('module5_feature_candidates')
    op.drop_table('module5_mvp_plans')
