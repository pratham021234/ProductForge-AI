"""competitor_discovery_agent

Revision ID: 0010_competitor_discovery_agent
Revises: 0009_competitor_intelligence
Create Date: 2026-08-20 10:20:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0010_competitor_discovery_agent'
down_revision = '0009_competitor_intelligence'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # Add customer_segment to competitor_analyses
    op.add_column('competitor_analyses', sa.Column('customer_segment', sa.String(length=255), nullable=True))
    
    # Add category and competitor_type to competitors
    op.add_column('competitors', sa.Column('category', sa.String(length=100), nullable=True))
    op.add_column('competitors', sa.Column('competitor_type', sa.String(length=50), nullable=True))

def downgrade() -> None:
    op.drop_column('competitors', 'competitor_type')
    op.drop_column('competitors', 'category')
    op.drop_column('competitor_analyses', 'customer_segment')
