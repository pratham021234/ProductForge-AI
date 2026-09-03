"""module5_prioritization

Revision ID: 0032_module5_prioritization
Revises: 0031_module5_feature_extraction
Create Date: 2026-08-21 18:25:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0032_module5_prioritization'
down_revision: Union[str, None] = '0031_module5_feature_extraction'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module5_priority_runs
    op.create_table(
        'module5_priority_runs',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('total_features', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('generated_by', sa.String(length=50), nullable=True),
        sa.Column('completed_at', sa.String(length=255), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_priority_runs_id'), 'module5_priority_runs', ['id'], unique=False)
    op.create_index(op.f('ix_module5_priority_runs_project_id'), 'module5_priority_runs', ['project_id'], unique=False)

    # module5_feature_priorities
    op.create_table(
        'module5_feature_priorities',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('rice_reach', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('rice_impact', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('rice_confidence', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('rice_effort', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('rice_score', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('ice_impact', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('ice_confidence', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('ice_ease', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('ice_score', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('moscow_category', sa.String(length=50), nullable=False, server_default='Could Have'),
        sa.Column('priority_rank', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('ai_reasoning', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['feature_id'], ['module5_extracted_features.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_feature_priorities_id'), 'module5_feature_priorities', ['id'], unique=False)
    op.create_index(op.f('ix_module5_feature_priorities_project_id'), 'module5_feature_priorities', ['project_id'], unique=False)
    op.create_index(op.f('ix_module5_feature_priorities_feature_id'), 'module5_feature_priorities', ['feature_id'], unique=True)


def downgrade() -> None:
    op.drop_table('module5_feature_priorities')
    op.drop_table('module5_priority_runs')
