"""module6_architecture_report

Revision ID: 0044_module6_architecture_report
Revises: 0043_module6_architecture_review
Create Date: 2026-08-22 10:31:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0044_module6_architecture_report'
down_revision: Union[str, None] = '0043_module6_architecture_review'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module6_architecture_reports
    op.create_table(
        'module6_architecture_reports',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('json_content', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('markdown_content', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['architecture_id'], ['module6_architectures.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module6_architecture_reports_id'), 'module6_architecture_reports', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_reports_project_id'), 'module6_architecture_reports', ['project_id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_reports_architecture_id'), 'module6_architecture_reports', ['architecture_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module6_architecture_reports')
