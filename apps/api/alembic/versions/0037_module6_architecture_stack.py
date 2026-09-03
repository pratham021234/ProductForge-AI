"""module6_architecture_stack

Revision ID: 0037_module6_architecture_stack
Revises: 0036_module6_architecture
Create Date: 2026-08-21 20:11:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0037_module6_architecture_stack'
down_revision: Union[str, None] = '0036_module6_architecture'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module6_architecture_stacks
    op.create_table(
        'module6_architecture_stacks',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('industry', sa.String(length=255), nullable=False),
        sa.Column('project_type', sa.String(length=255), nullable=False),
        sa.Column('expected_users', sa.String(length=255), nullable=False),
        sa.Column('budget', sa.String(length=255), nullable=False),
        sa.Column('team_size', sa.String(length=255), nullable=False),
        sa.Column('product_description', sa.Text(), nullable=True),
        sa.Column('ai_requirements', sa.String(length=255), nullable=True),
        sa.Column('scale_requirements', sa.String(length=255), nullable=True),
        sa.Column('compliance_requirements', sa.String(length=255), nullable=True),
        sa.Column('recommendation', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('confidence_score', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['architecture_id'], ['module6_architectures.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('architecture_id', name='uq_module6_architecture_stack_arch_id')
    )
    op.create_index(op.f('ix_module6_architecture_stacks_id'), 'module6_architecture_stacks', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_stacks_project_id'), 'module6_architecture_stacks', ['project_id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_stacks_architecture_id'), 'module6_architecture_stacks', ['architecture_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module6_architecture_stacks')
