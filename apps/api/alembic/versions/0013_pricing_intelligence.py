"""pricing_intelligence

Revision ID: 0013_pricing_intelligence
Revises: 0012_feature_matrix
Create Date: 2026-08-20 11:10:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0013_pricing_intelligence'
down_revision: Union[str, None] = '0012_feature_matrix'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # competitor_pricing
    op.create_table('competitor_pricing',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('project_id', sa.Uuid(), nullable=False),
        sa.Column('competitor_id', sa.Uuid(), nullable=False),
        sa.Column('plan_name', sa.String(length=100), nullable=False),
        sa.Column('pricing_model', sa.String(length=100), nullable=True),
        sa.Column('monthly_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('annual_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('currency', sa.String(length=10), server_default='USD', nullable=False),
        sa.Column('free_trial', sa.Boolean(), server_default=sa.text('false'), nullable=False),
        sa.Column('freemium', sa.Boolean(), server_default=sa.text('false'), nullable=False),
        sa.Column('target_segment', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_pricing_competitor_id'), 'competitor_pricing', ['competitor_id'], unique=False)
    op.create_index(op.f('ix_competitor_pricing_id'), 'competitor_pricing', ['id'], unique=False)
    op.create_index(op.f('ix_competitor_pricing_project_id'), 'competitor_pricing', ['project_id'], unique=False)

    # pricing_analysis
    op.create_table('pricing_analysis',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('project_id', sa.Uuid(), nullable=False),
        sa.Column('lowest_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('highest_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('average_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('median_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('pricing_summary', sa.Text(), nullable=True),
        sa.Column('market_position', sa.Text(), nullable=True),
        sa.Column('generated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_pricing_analysis_id'), 'pricing_analysis', ['id'], unique=False)
    op.create_index(op.f('ix_pricing_analysis_project_id'), 'pricing_analysis', ['project_id'], unique=True)

    # pricing_snapshots
    op.create_table('pricing_snapshots',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('competitor_id', sa.Uuid(), nullable=False),
        sa.Column('snapshot_date', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('monthly_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('annual_price', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_pricing_snapshots_competitor_id'), 'pricing_snapshots', ['competitor_id'], unique=False)
    op.create_index(op.f('ix_pricing_snapshots_id'), 'pricing_snapshots', ['id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_pricing_snapshots_id'), table_name='pricing_snapshots')
    op.drop_index(op.f('ix_pricing_snapshots_competitor_id'), table_name='pricing_snapshots')
    op.drop_table('pricing_snapshots')

    op.drop_index(op.f('ix_pricing_analysis_project_id'), table_name='pricing_analysis')
    op.drop_index(op.f('ix_pricing_analysis_id'), table_name='pricing_analysis')
    op.drop_table('pricing_analysis')

    op.drop_index(op.f('ix_competitor_pricing_project_id'), table_name='competitor_pricing')
    op.drop_index(op.f('ix_competitor_pricing_id'), table_name='competitor_pricing')
    op.drop_index(op.f('ix_competitor_pricing_competitor_id'), table_name='competitor_pricing')
    op.drop_table('competitor_pricing')
