"""module5_mvp_scope

Revision ID: 0033_module5_mvp_scope
Revises: 0032_module5_prioritization
Create Date: 2026-08-21 18:28:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0033_module5_mvp_scope'
down_revision: Union[str, None] = '0032_module5_prioritization'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module5_mvp_scopes
    op.create_table(
        'module5_mvp_scopes',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('summary', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_mvp_scopes_id'), 'module5_mvp_scopes', ['id'], unique=False)
    op.create_index(op.f('ix_module5_mvp_scopes_project_id'), 'module5_mvp_scopes', ['project_id'], unique=False)

    # module5_mvp_scope_items
    op.create_table(
        'module5_mvp_scope_items',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('mvp_scope_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_name', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=50), nullable=False),
        sa.Column('reasoning', sa.Text(), nullable=True),
        sa.Column('priority_score', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['mvp_scope_id'], ['module5_mvp_scopes.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_mvp_scope_items_id'), 'module5_mvp_scope_items', ['id'], unique=False)
    op.create_index(op.f('ix_module5_mvp_scope_items_mvp_scope_id'), 'module5_mvp_scope_items', ['mvp_scope_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module5_mvp_scope_items')
    op.drop_table('module5_mvp_scopes')
