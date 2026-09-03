"""module5_prd

Revision ID: 0034_module5_prd
Revises: 0033_module5_mvp_scope
Create Date: 2026-08-21 18:48:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0034_module5_prd'
down_revision: Union[str, None] = '0033_module5_mvp_scope'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module5_feature_prds
    op.create_table(
        'module5_feature_prds',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('feature_name', sa.String(length=255), nullable=False),
        sa.Column('purpose', sa.Text(), nullable=True),
        sa.Column('problem_statement', sa.Text(), nullable=True),
        sa.Column('business_value', sa.Text(), nullable=True),
        sa.Column('functional_requirements', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('non_functional_requirements', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('success_metrics', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('dependencies', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('risks', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('future_enhancements', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('generated_by_ai', sa.Boolean(), nullable=False),
        sa.Column('generation_version', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['feature_id'], ['module5_extracted_features.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_feature_prds_feature_id'), 'module5_feature_prds', ['feature_id'], unique=False)
    op.create_index(op.f('ix_module5_feature_prds_id'), 'module5_feature_prds', ['id'], unique=False)
    op.create_index(op.f('ix_module5_feature_prds_project_id'), 'module5_feature_prds', ['project_id'], unique=False)

    # module5_prd_user_stories
    op.create_table(
        'module5_prd_user_stories',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('prd_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('priority', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['prd_id'], ['module5_feature_prds.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_prd_user_stories_id'), 'module5_prd_user_stories', ['id'], unique=False)
    op.create_index(op.f('ix_module5_prd_user_stories_prd_id'), 'module5_prd_user_stories', ['prd_id'], unique=False)

    # module5_prd_acceptance_criteria
    op.create_table(
        'module5_prd_acceptance_criteria',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('prd_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('criterion', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['prd_id'], ['module5_feature_prds.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_prd_acceptance_criteria_id'), 'module5_prd_acceptance_criteria', ['id'], unique=False)
    op.create_index(op.f('ix_module5_prd_acceptance_criteria_prd_id'), 'module5_prd_acceptance_criteria', ['prd_id'], unique=False)

    # module5_prd_versions
    op.create_table(
        'module5_prd_versions',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('prd_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('version_number', sa.Integer(), nullable=False),
        sa.Column('change_summary', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['prd_id'], ['module5_feature_prds.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_prd_versions_id'), 'module5_prd_versions', ['id'], unique=False)
    op.create_index(op.f('ix_module5_prd_versions_prd_id'), 'module5_prd_versions', ['prd_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module5_prd_versions')
    op.drop_table('module5_prd_acceptance_criteria')
    op.drop_table('module5_prd_user_stories')
    op.drop_table('module5_feature_prds')
