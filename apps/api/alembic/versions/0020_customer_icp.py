"""customer_icp

Revision ID: 0020_customer_icp
Revises: 0019_persona_ai_fields
Create Date: 2026-08-20 20:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '0020_customer_icp'
down_revision: Union[str, None] = '0019_persona_ai_fields'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'customer_icps',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False),
        
        sa.Column('industry', sa.String(length=255), nullable=True),
        sa.Column('customer_segment', sa.String(length=255), nullable=True),
        sa.Column('company_size', sa.String(length=255), nullable=True),
        sa.Column('revenue_range', sa.String(length=255), nullable=True),
        sa.Column('geography', sa.String(length=255), nullable=True),
        
        sa.Column('buyer_type', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        
        sa.Column('monthly_budget', sa.String(length=255), nullable=True),
        sa.Column('technology_maturity', sa.String(length=50), nullable=True),
        sa.Column('digital_adoption_score', sa.Integer(), nullable=True),
        
        sa.Column('pain_points', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('goals', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('buying_triggers', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('objections', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        
        sa.Column('positioning', sa.Text(), nullable=True),
        sa.Column('executive_summary', sa.Text(), nullable=True),
        
        sa.Column('is_deleted', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_customer_icps_id'), 'customer_icps', ['id'], unique=False)
    op.create_index(op.f('ix_customer_icps_project_id'), 'customer_icps', ['project_id'], unique=False)


def downgrade() -> None:
    op.drop_table('customer_icps')