"""validation_reports_expansion

Revision ID: 0008_val_reports_exp
Revises: 0007_validation_scores
Create Date: 2026-08-19 18:57:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0008_val_reports_exp'
down_revision = '0007_validation_scores'
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.add_column('validation_reports', sa.Column('status', sa.String(length=50), server_default='pending', nullable=False))
    op.add_column('validation_reports', sa.Column('report_json', sa.JSON(), nullable=True))
    op.add_column('validation_reports', sa.Column('generated_at', sa.DateTime(timezone=True), nullable=True))
    op.create_index(op.f('ix_validation_reports_status'), 'validation_reports', ['status'], unique=False)

def downgrade() -> None:
    op.drop_index(op.f('ix_validation_reports_status'), table_name='validation_reports')
    op.drop_column('validation_reports', 'generated_at')
    op.drop_column('validation_reports', 'report_json')
    op.drop_column('validation_reports', 'status')
