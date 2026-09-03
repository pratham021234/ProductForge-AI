"""research_insights

Revision ID: 0023_research_insights
Revises: 0022_journey_mapping
Create Date: 2026-08-21 17:12:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0023_research_insights'
down_revision: Union[str, None] = '0022_journey_mapping'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # research_insights
    op.create_table(
        'research_insights',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('top_pain_point', sa.String(length=255), nullable=True),
        sa.Column('biggest_opportunity', sa.String(length=255), nullable=True),
        sa.Column('primary_buyer', sa.String(length=255), nullable=True),
        sa.Column('primary_goal', sa.String(length=255), nullable=True),
        sa.Column('positioning', sa.Text(), nullable=True),
        sa.Column('customer_maturity', sa.String(length=255), nullable=True),
        sa.Column('recommendations_json', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_research_insights_id'), 'research_insights', ['id'], unique=False)
    op.create_index(op.f('ix_research_insights_project_id'), 'research_insights', ['project_id'], unique=True)

def downgrade() -> None:
    op.drop_table('research_insights')
