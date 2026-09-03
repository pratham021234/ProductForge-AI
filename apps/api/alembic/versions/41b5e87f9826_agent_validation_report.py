"""agent_validation_report

Revision ID: 41b5e87f9826
Revises: 0050
Create Date: 2026-08-22 16:10:51.306587
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '41b5e87f9826'
down_revision: Union[str, None] = '0050'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('idea_validations', sa.Column('pain_score', sa.Integer(), nullable=True))
    op.add_column('idea_validations', sa.Column('market_score', sa.Integer(), nullable=True))
    op.add_column('idea_validations', sa.Column('risk_score', sa.Integer(), nullable=True))
    op.add_column('idea_validations', sa.Column('validation_score', sa.Integer(), nullable=True))
    op.add_column('idea_validations', sa.Column('executive_summary', sa.Text(), nullable=True))
    op.add_column('idea_validations', sa.Column('strengths', sa.JSON(), nullable=True))
    op.add_column('idea_validations', sa.Column('risks', sa.JSON(), nullable=True))
    op.add_column('idea_validations', sa.Column('suggestions', sa.JSON(), nullable=True))
    op.drop_index(op.f('ix_idea_validations_status'), table_name='idea_validations')
    op.drop_column('idea_validations', 'country')
    op.drop_column('idea_validations', 'deleted_at')
    op.drop_column('idea_validations', 'problem_description')
    op.drop_column('idea_validations', 'idea_title')
    op.drop_column('idea_validations', 'customer_segment')
    op.drop_column('idea_validations', 'industry')
    op.drop_column('idea_validations', 'target_users')
    op.drop_column('idea_validations', 'status')


def downgrade() -> None:
    op.add_column('idea_validations', sa.Column('status', sa.VARCHAR(length=50), server_default=sa.text("'draft'::character varying"), autoincrement=False, nullable=False))
    op.add_column('idea_validations', sa.Column('target_users', sa.TEXT(), autoincrement=False, nullable=True))
    op.add_column('idea_validations', sa.Column('industry', sa.VARCHAR(length=255), autoincrement=False, nullable=False))
    op.add_column('idea_validations', sa.Column('customer_segment', sa.VARCHAR(length=255), autoincrement=False, nullable=False))
    op.add_column('idea_validations', sa.Column('idea_title', sa.VARCHAR(length=255), autoincrement=False, nullable=False))
    op.add_column('idea_validations', sa.Column('problem_description', sa.TEXT(), autoincrement=False, nullable=True))
    op.add_column('idea_validations', sa.Column('deleted_at', postgresql.TIMESTAMP(timezone=True), autoincrement=False, nullable=True))
    op.add_column('idea_validations', sa.Column('country', sa.VARCHAR(length=255), autoincrement=False, nullable=False))
    op.create_index(op.f('ix_idea_validations_status'), 'idea_validations', ['status'], unique=False)
    op.drop_column('idea_validations', 'suggestions')
    op.drop_column('idea_validations', 'risks')
    op.drop_column('idea_validations', 'strengths')
    op.drop_column('idea_validations', 'executive_summary')
    op.drop_column('idea_validations', 'validation_score')
    op.drop_column('idea_validations', 'risk_score')
    op.drop_column('idea_validations', 'market_score')
    op.drop_column('idea_validations', 'pain_score')
