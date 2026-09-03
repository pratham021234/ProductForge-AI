"""module5_feature_extraction

Revision ID: 0031_module5_feature_extraction
Revises: 0030_module5_mvp
Create Date: 2026-08-21 18:22:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0031_module5_feature_extraction'
down_revision: Union[str, None] = '0030_module5_mvp'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module5_extracted_features
    op.create_table(
        'module5_extracted_features',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('problem_solved', sa.Text(), nullable=True),
        sa.Column('target_persona', sa.Text(), nullable=True),
        sa.Column('category', sa.String(length=100), nullable=True),
        sa.Column('source_evidence', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('generated_by', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module5_extracted_features_id'), 'module5_extracted_features', ['id'], unique=False)
    op.create_index(op.f('ix_module5_extracted_features_project_id'), 'module5_extracted_features', ['project_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module5_extracted_features')
