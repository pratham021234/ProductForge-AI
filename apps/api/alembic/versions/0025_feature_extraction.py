"""feature_extraction

Revision ID: 0025_feature_extraction
Revises: 0024_mvp_foundation
Create Date: 2026-08-21 17:57:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0025_feature_extraction'
down_revision: Union[str, None] = '0024_mvp_foundation'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # feature_extractions
    op.create_table(
        'feature_extractions',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('generation_status', sa.String(length=50), nullable=False, server_default='pending'),
        sa.Column('generated_at', sa.String(length=255), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['created_by'], ['users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_feature_extractions_id'), 'feature_extractions', ['id'], unique=False)
    op.create_index(op.f('ix_feature_extractions_project_id'), 'feature_extractions', ['project_id'], unique=True)
    op.create_index(op.f('ix_feature_extractions_generation_status'), 'feature_extractions', ['generation_status'], unique=False)

    # extracted_features
    op.create_table(
        'extracted_features',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('extraction_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_name', sa.String(length=255), nullable=False),
        sa.Column('feature_description', sa.Text(), nullable=False),
        sa.Column('feature_category', sa.String(length=100), nullable=False),
        sa.Column('business_value', sa.Integer(), nullable=False),
        sa.Column('user_value', sa.Integer(), nullable=False),
        sa.Column('innovation_score', sa.Integer(), nullable=False),
        sa.Column('confidence_score', sa.Integer(), nullable=False),
        sa.Column('reasoning', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['extraction_id'], ['feature_extractions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_extracted_features_id'), 'extracted_features', ['id'], unique=False)
    op.create_index(op.f('ix_extracted_features_extraction_id'), 'extracted_features', ['extraction_id'], unique=False)
    op.create_index(op.f('ix_extracted_features_feature_category'), 'extracted_features', ['feature_category'], unique=False)


def downgrade() -> None:
    op.drop_table('extracted_features')
    op.drop_table('feature_extractions')
