"""feature_matrix

Revision ID: 0012_feature_matrix
Revises: 0011_competitor_research
Create Date: 2026-08-20 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0012_feature_matrix'
down_revision: Union[str, None] = '0011_competitor_research'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # feature_matrices
    op.create_table('feature_matrices',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('project_id', sa.Uuid(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='PENDING'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_feature_matrices_id'), 'feature_matrices', ['id'], unique=False)
    op.create_index(op.f('ix_feature_matrices_project_id'), 'feature_matrices', ['project_id'], unique=False)
    op.create_index(op.f('ix_feature_matrices_status'), 'feature_matrices', ['status'], unique=False)

    # features
    op.create_table('features',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('matrix_id', sa.Uuid(), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['matrix_id'], ['feature_matrices.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_features_id'), 'features', ['id'], unique=False)
    op.create_index(op.f('ix_features_matrix_id'), 'features', ['matrix_id'], unique=False)

    # competitor_feature_mappings
    op.create_table('competitor_feature_mappings',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('feature_id', sa.Uuid(), nullable=False),
        sa.Column('competitor_id', sa.Uuid(), nullable=False),
        sa.Column('is_supported', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('status_text', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['feature_id'], ['features.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_feature_mappings_competitor_id'), 'competitor_feature_mappings', ['competitor_id'], unique=False)
    op.create_index(op.f('ix_competitor_feature_mappings_feature_id'), 'competitor_feature_mappings', ['feature_id'], unique=False)
    op.create_index(op.f('ix_competitor_feature_mappings_id'), 'competitor_feature_mappings', ['id'], unique=False)

    # product_feature_mappings
    op.create_table('product_feature_mappings',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('feature_id', sa.Uuid(), nullable=False),
        sa.Column('is_supported', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('status_text', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['feature_id'], ['features.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_product_feature_mappings_feature_id'), 'product_feature_mappings', ['feature_id'], unique=False)
    op.create_index(op.f('ix_product_feature_mappings_id'), 'product_feature_mappings', ['id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_product_feature_mappings_id'), table_name='product_feature_mappings')
    op.drop_index(op.f('ix_product_feature_mappings_feature_id'), table_name='product_feature_mappings')
    op.drop_table('product_feature_mappings')

    op.drop_index(op.f('ix_competitor_feature_mappings_id'), table_name='competitor_feature_mappings')
    op.drop_index(op.f('ix_competitor_feature_mappings_feature_id'), table_name='competitor_feature_mappings')
    op.drop_index(op.f('ix_competitor_feature_mappings_competitor_id'), table_name='competitor_feature_mappings')
    op.drop_table('competitor_feature_mappings')

    op.drop_index(op.f('ix_features_matrix_id'), table_name='features')
    op.drop_index(op.f('ix_features_id'), table_name='features')
    op.drop_table('features')

    op.drop_index(op.f('ix_feature_matrices_status'), table_name='feature_matrices')
    op.drop_index(op.f('ix_feature_matrices_project_id'), table_name='feature_matrices')
    op.drop_index(op.f('ix_feature_matrices_id'), table_name='feature_matrices')
    op.drop_table('feature_matrices')
