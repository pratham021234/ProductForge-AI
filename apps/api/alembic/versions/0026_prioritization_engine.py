"""prioritization_engine

Revision ID: 0026_prioritization_engine
Revises: 0025_feature_extraction
Create Date: 2026-08-21 18:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0026_prioritization_engine'
down_revision: Union[str, None] = '0025_feature_extraction'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # feature_prioritizations
    op.create_table(
        'feature_prioritizations',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('reach_score', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('impact_score', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('confidence_score', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('effort_score', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('ease_score', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('rice_score', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('ice_score', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('moscow_category', sa.String(length=50), nullable=False, server_default='Could Have'),
        sa.Column('priority_rank', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['feature_id'], ['mvp_features.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_feature_prioritizations_feature_id'), 'feature_prioritizations', ['feature_id'], unique=True)
    op.create_index(op.f('ix_feature_prioritizations_id'), 'feature_prioritizations', ['id'], unique=False)
    op.create_index(op.f('ix_feature_prioritizations_project_id'), 'feature_prioritizations', ['project_id'], unique=False)


def downgrade() -> None:
    op.drop_table('feature_prioritizations')
