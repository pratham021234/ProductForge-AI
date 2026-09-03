"""jtbd_reports

Revision ID: 0021_jtbd_reports
Revises: 0020_customer_icp
Create Date: 2026-08-21 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0021_jtbd_reports'
down_revision: Union[str, None] = '0020_customer_icp'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    op.create_table(
        'jtbd_reports',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_by', postgresql.UUID(as_uuid=True), nullable=True),
        
        sa.Column('functional_jobs', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('emotional_jobs', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('social_jobs', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        
        sa.Column('pain_points', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('desired_outcomes', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        
        sa.Column('alternatives', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('opportunities', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('recommendations', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        
        sa.Column('summary', sa.Text(), nullable=True),
        sa.Column('generated_at', sa.DateTime(timezone=True), nullable=True),
        
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['created_by'], ['users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_jtbd_reports_id'), 'jtbd_reports', ['id'], unique=False)
    op.create_index(op.f('ix_jtbd_reports_project_id'), 'jtbd_reports', ['project_id'], unique=True)

def downgrade() -> None:
    op.drop_table('jtbd_reports')
