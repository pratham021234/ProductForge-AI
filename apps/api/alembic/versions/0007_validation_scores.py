"""validation_scores

Revision ID: 0007_validation_scores
Revises: 0006_idea_validation
Create Date: 2026-08-19 18:50:00.000000

"""
from alembic import op
import sqlalchemy as sa

revision = '0007_validation_scores'
down_revision = '0006_idea_validation'
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.add_column('validation_reports', sa.Column('pain_score', sa.Float(), nullable=True))
    op.add_column('validation_reports', sa.Column('market_score', sa.Float(), nullable=True))
    op.add_column('validation_reports', sa.Column('competition_score', sa.Float(), nullable=True))
    op.add_column('validation_reports', sa.Column('risk_score', sa.Float(), nullable=True))
    op.add_column('validation_reports', sa.Column('opportunity_score', sa.Float(), nullable=True))
    op.add_column('validation_reports', sa.Column('overall_validation_score', sa.Float(), nullable=True))
    op.add_column('validation_reports', sa.Column('summary', sa.Text(), nullable=True))

def downgrade() -> None:
    op.drop_column('validation_reports', 'summary')
    op.drop_column('validation_reports', 'overall_validation_score')
    op.drop_column('validation_reports', 'opportunity_score')
    op.drop_column('validation_reports', 'risk_score')
    op.drop_column('validation_reports', 'competition_score')
    op.drop_column('validation_reports', 'market_score')
    op.drop_column('validation_reports', 'pain_score')
