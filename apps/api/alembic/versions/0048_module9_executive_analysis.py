"""module9 executive analysis

Revision ID: 0048
Revises: 0047
Create Date: 2026-08-22 13:56:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '0048'
down_revision = '0047'
branch_labels = None
depends_on = None

def upgrade():
    op.create_table(
        'report_executive_analyses',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('report_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('overall_score', sa.Integer(), nullable=True),
        sa.Column('decision', sa.String(), nullable=True),
        sa.Column('confidence', sa.String(), nullable=True),
        sa.Column('generation_status', sa.String(), nullable=False, server_default='PENDING'),
        sa.Column('executive_summary', sa.Text(), nullable=True),
        sa.Column('score_breakdown', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('opportunities', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('risks', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('strategic_recommendations', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('product_positioning', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('why_product_could_win', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('why_product_could_fail', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('recommended_next_steps', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['report_id'], ['reports.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('report_id')
    )

def downgrade():
    op.drop_table('report_executive_analyses')
