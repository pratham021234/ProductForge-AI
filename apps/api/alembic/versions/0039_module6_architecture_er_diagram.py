"""module6_architecture_er_diagram

Revision ID: 0039_module6_architecture_er_diagram
Revises: 0038_module6_architecture_schema
Create Date: 2026-08-21 20:20:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0039_module6_architecture_er_diagram'
down_revision: Union[str, None] = '0038_module6_architecture_schema'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module6_architecture_er_diagrams
    op.create_table(
        'module6_architecture_er_diagrams',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('mermaid_code', sa.Text(), nullable=False),
        sa.Column('diagram_metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['architecture_id'], ['module6_architectures.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('architecture_id', name='uq_module6_architecture_er_diagram_arch_id')
    )
    op.create_index(op.f('ix_module6_architecture_er_diagrams_id'), 'module6_architecture_er_diagrams', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_er_diagrams_project_id'), 'module6_architecture_er_diagrams', ['project_id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_er_diagrams_architecture_id'), 'module6_architecture_er_diagrams', ['architecture_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module6_architecture_er_diagrams')
