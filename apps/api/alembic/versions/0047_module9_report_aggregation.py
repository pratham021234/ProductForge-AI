"""module9_report_aggregation

Revision ID: 0047
Revises: 0046
Create Date: 2026-08-22

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '0047'
down_revision = '0046'
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.add_column('reports', sa.Column('completion_percentage', sa.Integer(), server_default='0', nullable=False))
    op.add_column('reports', sa.Column('sections', postgresql.JSONB(astext_type=sa.Text()), server_default='{}', nullable=False))

def downgrade() -> None:
    op.drop_column('reports', 'sections')
    op.drop_column('reports', 'completion_percentage')
