"""swot_generator

Revision ID: 0015_swot_generator
Revises: 0014_market_gaps_type
Create Date: 2026-08-20 11:35:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '0015_swot_generator'
down_revision: Union[str, None] = '0014_market_gaps_type'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'swot_analyses',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('competitor_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('generated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_swot_analyses_competitor_id'), 'swot_analyses', ['competitor_id'], unique=False)
    op.create_index(op.f('ix_swot_analyses_id'), 'swot_analyses', ['id'], unique=False)
    op.create_index(op.f('ix_swot_analyses_project_id'), 'swot_analyses', ['project_id'], unique=False)

    op.create_table(
        'swot_items',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('swot_analysis_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('category', sa.Enum('STRENGTH', 'WEAKNESS', 'OPPORTUNITY', 'THREAT', name='swotcategory'), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('confidence_score', sa.Numeric(precision=3, scale=1), nullable=True),
        sa.Column('reasoning', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['swot_analysis_id'], ['swot_analyses.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_swot_items_id'), 'swot_items', ['id'], unique=False)
    op.create_index(op.f('ix_swot_items_swot_analysis_id'), 'swot_items', ['swot_analysis_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_swot_items_swot_analysis_id'), table_name='swot_items')
    op.drop_index(op.f('ix_swot_items_id'), table_name='swot_items')
    op.drop_table('swot_items')
    
    op.drop_index(op.f('ix_swot_analyses_project_id'), table_name='swot_analyses')
    op.drop_index(op.f('ix_swot_analyses_id'), table_name='swot_analyses')
    op.drop_index(op.f('ix_swot_analyses_competitor_id'), table_name='swot_analyses')
    op.drop_table('swot_analyses')
    op.execute('DROP TYPE swotcategory')
