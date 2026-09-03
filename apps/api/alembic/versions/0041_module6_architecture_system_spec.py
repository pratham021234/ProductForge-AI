"""module6_architecture_system_spec

Revision ID: 0041_module6_architecture_system_spec
Revises: 0040_module6_architecture_api_spec
Create Date: 2026-08-21 20:29:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0041_module6_architecture_system_spec'
down_revision: Union[str, None] = '0040_module6_architecture_api_spec'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module6_architecture_system_specs
    op.create_table(
        'module6_architecture_system_specs',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_json', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('mermaid_code', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['architecture_id'], ['module6_architectures.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('architecture_id', name='uq_module6_architecture_system_spec_arch_id')
    )
    op.create_index(op.f('ix_module6_architecture_system_specs_id'), 'module6_architecture_system_specs', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_system_specs_project_id'), 'module6_architecture_system_specs', ['project_id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_system_specs_architecture_id'), 'module6_architecture_system_specs', ['architecture_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module6_architecture_system_specs')
