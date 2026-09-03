"""competitor_intelligence

Revision ID: 0009_competitor_intelligence
Revises: 0008_val_reports_exp
Create Date: 2026-08-20 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0009_competitor_intelligence'
down_revision = '0008_val_reports_exp'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # competitor_analyses
    op.create_table('competitor_analyses',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('project_id', sa.UUID(), nullable=False),
        sa.Column('status', sa.String(length=50), server_default='PENDING', nullable=False),
        sa.Column('industry', sa.String(length=100), nullable=True),
        sa.Column('market', sa.String(length=100), nullable=True),
        sa.Column('country', sa.String(length=100), nullable=True),
        sa.Column('summary', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_analyses_project_id'), 'competitor_analyses', ['project_id'], unique=False)
    op.create_index(op.f('ix_competitor_analyses_status'), 'competitor_analyses', ['status'], unique=False)

    # competitors
    op.create_table('competitors',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('analysis_id', sa.UUID(), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('website', sa.String(length=255), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('target_market', sa.String(length=255), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['analysis_id'], ['competitor_analyses.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitors_analysis_id'), 'competitors', ['analysis_id'], unique=False)

    # competitor_features
    op.create_table('competitor_features',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('competitor_id', sa.UUID(), nullable=False),
        sa.Column('feature_name', sa.String(length=255), nullable=False),
        sa.Column('feature_category', sa.String(length=100), nullable=True),
        sa.Column('is_supported', sa.Boolean(), server_default='false', nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_features_competitor_id'), 'competitor_features', ['competitor_id'], unique=False)

    # pricing_data
    op.create_table('pricing_data',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('competitor_id', sa.UUID(), nullable=False),
        sa.Column('plan_name', sa.String(length=100), nullable=False),
        sa.Column('price', sa.Float(), nullable=True),
        sa.Column('billing_cycle', sa.String(length=50), nullable=True),
        sa.Column('currency', sa.String(length=10), server_default='USD', nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_pricing_data_competitor_id'), 'pricing_data', ['competitor_id'], unique=False)

    # market_gaps
    op.create_table('market_gaps',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('analysis_id', sa.UUID(), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('opportunity_score', sa.Numeric(precision=3, scale=1), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['analysis_id'], ['competitor_analyses.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_market_gaps_analysis_id'), 'market_gaps', ['analysis_id'], unique=False)

def downgrade() -> None:
    op.drop_table('market_gaps')
    op.drop_table('pricing_data')
    op.drop_table('competitor_features')
    op.drop_table('competitors')
    op.drop_table('competitor_analyses')
