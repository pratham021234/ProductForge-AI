"""Add ReportShare model

Revision ID: 0049
Revises: 0048
Create Date: 2026-08-22 14:09:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '0049'
down_revision = '0048'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table('report_shares',
    sa.Column('report_id', sa.UUID(), nullable=False),
    sa.Column('share_token', sa.String(length=64), nullable=False),
    sa.Column('enabled', sa.Boolean(), nullable=False),
    sa.Column('expires_at', sa.String(length=50), nullable=True),
    sa.Column('created_by', sa.UUID(), nullable=True),
    sa.Column('id', sa.UUID(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.ForeignKeyConstraint(['created_by'], ['users.id'], ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['report_id'], ['reports.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_report_shares_id'), 'report_shares', ['id'], unique=False)
    op.create_index(op.f('ix_report_shares_report_id'), 'report_shares', ['report_id'], unique=False)
    op.create_index(op.f('ix_report_shares_share_token'), 'report_shares', ['share_token'], unique=True)


def downgrade() -> None:
    op.drop_index(op.f('ix_report_shares_share_token'), table_name='report_shares')
    op.drop_index(op.f('ix_report_shares_report_id'), table_name='report_shares')
    op.drop_index(op.f('ix_report_shares_id'), table_name='report_shares')
    op.drop_table('report_shares')
