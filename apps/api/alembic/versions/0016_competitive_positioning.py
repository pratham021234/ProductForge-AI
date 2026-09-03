"""competitive_positioning

Revision ID: 0016_competitive_positioning
Revises: 0015_swot_generator
Create Date: 2026-08-20 12:03:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '0016_competitive_positioning'
down_revision: Union[str, None] = '0015_swot_generator'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. positioning_reports
    op.create_table(
        'positioning_reports',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('generated_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('positioning_statement', sa.Text(), nullable=True),
        sa.Column('unique_value_proposition', sa.Text(), nullable=True),
        sa.Column('executive_summary', sa.Text(), nullable=True),
        sa.Column('strategic_recommendations', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['generated_by'], ['users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_positioning_reports_id'), 'positioning_reports', ['id'], unique=False)
    op.create_index(op.f('ix_positioning_reports_project_id'), 'positioning_reports', ['project_id'], unique=False)

    # 2. competitive_advantages
    op.create_table(
        'competitive_advantages',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('positioning_report_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('score', sa.Numeric(precision=3, scale=1), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['positioning_report_id'], ['positioning_reports.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitive_advantages_id'), 'competitive_advantages', ['id'], unique=False)
    op.create_index(op.f('ix_competitive_advantages_positioning_report_id'), 'competitive_advantages', ['positioning_report_id'], unique=False)

    # 3. differentiators
    op.create_table(
        'differentiators',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('positioning_report_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('importance_score', sa.Numeric(precision=3, scale=1), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['positioning_report_id'], ['positioning_reports.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_differentiators_id'), 'differentiators', ['id'], unique=False)
    op.create_index(op.f('ix_differentiators_positioning_report_id'), 'differentiators', ['positioning_report_id'], unique=False)

    # 4. market_positions
    op.create_table(
        'market_positions',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('positioning_report_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('position_category', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('confidence_score', sa.Numeric(precision=3, scale=1), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['positioning_report_id'], ['positioning_reports.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_market_positions_id'), 'market_positions', ['id'], unique=False)
    op.create_index(op.f('ix_market_positions_positioning_report_id'), 'market_positions', ['positioning_report_id'], unique=False)

    # 5. competitive_moats
    op.create_table(
        'competitive_moats',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('positioning_report_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('moat_type', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('strength_score', sa.Numeric(precision=3, scale=1), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['positioning_report_id'], ['positioning_reports.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitive_moats_id'), 'competitive_moats', ['id'], unique=False)
    op.create_index(op.f('ix_competitive_moats_positioning_report_id'), 'competitive_moats', ['positioning_report_id'], unique=False)


def downgrade() -> None:
    op.drop_table('competitive_moats')
    op.drop_table('market_positions')
    op.drop_table('differentiators')
    op.drop_table('competitive_advantages')
    op.drop_table('positioning_reports')
