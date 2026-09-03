"""idea_validation

Revision ID: 0006_idea_validation
Revises: 0005_user_profile_expansion
Create Date: 2026-08-19 18:36:00.000000

"""
from alembic import op
import sqlalchemy as sa

revision = '0006_idea_validation'
down_revision = '0005_user_profile_expansion'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # Create idea_validations table
    op.create_table(
        'idea_validations',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('project_id', sa.UUID(), nullable=False),
        sa.Column('idea_title', sa.String(length=255), nullable=False),
        sa.Column('industry', sa.String(length=255), nullable=False),
        sa.Column('country', sa.String(length=255), nullable=False),
        sa.Column('customer_segment', sa.String(length=255), nullable=False),
        sa.Column('problem_description', sa.Text(), nullable=True),
        sa.Column('target_users', sa.Text(), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='draft'),
        sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.text('now()')),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_idea_validations_id'), 'idea_validations', ['id'], unique=False)
    op.create_index(op.f('ix_idea_validations_project_id'), 'idea_validations', ['project_id'], unique=False)
    op.create_index(op.f('ix_idea_validations_status'), 'idea_validations', ['status'], unique=False)

    # Create validation_reports table
    op.create_table(
        'validation_reports',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('validation_id', sa.UUID(), nullable=False),
        sa.Column('report_content', sa.Text(), nullable=False),
        sa.Column('version', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.text('now()')),
        sa.ForeignKeyConstraint(['validation_id'], ['idea_validations.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_validation_reports_id'), 'validation_reports', ['id'], unique=False)
    op.create_index(op.f('ix_validation_reports_validation_id'), 'validation_reports', ['validation_id'], unique=False)

def downgrade() -> None:
    op.drop_index(op.f('ix_validation_reports_validation_id'), table_name='validation_reports')
    op.drop_index(op.f('ix_validation_reports_id'), table_name='validation_reports')
    op.drop_table('validation_reports')
    
    op.drop_index(op.f('ix_idea_validations_status'), table_name='idea_validations')
    op.drop_index(op.f('ix_idea_validations_project_id'), table_name='idea_validations')
    op.drop_index(op.f('ix_idea_validations_id'), table_name='idea_validations')
    op.drop_table('idea_validations')
