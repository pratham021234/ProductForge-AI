"""mvp_scope_builder

Revision ID: 0027_mvp_scope_builder
Revises: 0026_prioritization_engine
Create Date: 2026-08-21 18:04:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0027_mvp_scope_builder'
down_revision: Union[str, None] = '0026_prioritization_engine'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # mvp_scopes
    op.create_table(
        'mvp_scopes',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('generated_at', sa.String(length=255), nullable=True),
        sa.Column('insights', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_mvp_scopes_id'), 'mvp_scopes', ['id'], unique=False)
    op.create_index(op.f('ix_mvp_scopes_project_id'), 'mvp_scopes', ['project_id'], unique=True)

    # scope_feature_decisions
    op.create_table(
        'scope_feature_decisions',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('scope_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('decision', sa.String(length=50), nullable=False),
        sa.Column('reason', sa.Text(), nullable=False),
        sa.Column('priority_score', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['feature_id'], ['mvp_features.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['scope_id'], ['mvp_scopes.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_scope_feature_decisions_decision'), 'scope_feature_decisions', ['decision'], unique=False)
    op.create_index(op.f('ix_scope_feature_decisions_feature_id'), 'scope_feature_decisions', ['feature_id'], unique=True)
    op.create_index(op.f('ix_scope_feature_decisions_id'), 'scope_feature_decisions', ['id'], unique=False)
    op.create_index(op.f('ix_scope_feature_decisions_scope_id'), 'scope_feature_decisions', ['scope_id'], unique=False)


def downgrade() -> None:
    op.drop_table('scope_feature_decisions')
    op.drop_table('mvp_scopes')
