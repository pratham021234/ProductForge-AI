"""module6_architecture_schema

Revision ID: 0038_module6_architecture_schema
Revises: 0037_module6_architecture_stack
Create Date: 2026-08-21 20:15:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0038_module6_architecture_schema'
down_revision: Union[str, None] = '0037_module6_architecture_stack'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module6_architecture_schemas
    op.create_table(
        'module6_architecture_schemas',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('additional_requirements', sa.Text(), nullable=True),
        sa.Column('schema_json', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('sql_ddl', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['architecture_id'], ['module6_architectures.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('architecture_id', name='uq_module6_architecture_schema_arch_id')
    )
    op.create_index(op.f('ix_module6_architecture_schemas_id'), 'module6_architecture_schemas', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_schemas_project_id'), 'module6_architecture_schemas', ['project_id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_schemas_architecture_id'), 'module6_architecture_schemas', ['architecture_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module6_architecture_schemas')
