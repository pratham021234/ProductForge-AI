"""module6_architecture_review

Revision ID: 0043_module6_architecture_review
Revises: 0042_module6_architecture_infrastructure
Create Date: 2026-08-22 10:26:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0043_module6_architecture_review'
down_revision: Union[str, None] = '0042_module6_architecture_infrastructure'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module6_architecture_reviews
    op.create_table(
        'module6_architecture_reviews',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('security_score', sa.Integer(), nullable=False),
        sa.Column('scalability_score', sa.Integer(), nullable=False),
        sa.Column('reliability_score', sa.Integer(), nullable=False),
        sa.Column('performance_score', sa.Integer(), nullable=False),
        sa.Column('infrastructure_score', sa.Integer(), nullable=False),
        sa.Column('ai_safety_score', sa.Integer(), nullable=False),
        sa.Column('overall_score', sa.Integer(), nullable=False),
        sa.Column('confidence', sa.String(length=50), nullable=False),
        sa.Column('summary', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['architecture_id'], ['module6_architectures.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module6_architecture_reviews_id'), 'module6_architecture_reviews', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_reviews_project_id'), 'module6_architecture_reviews', ['project_id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_reviews_architecture_id'), 'module6_architecture_reviews', ['architecture_id'], unique=False)

    # module6_architecture_review_findings
    op.create_table(
        'module6_architecture_review_findings',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('review_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('rule_id', sa.String(length=100), nullable=True),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('severity', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('impact', sa.Text(), nullable=False),
        sa.Column('recommendation_text', sa.Text(), nullable=False),
        sa.Column('effort', sa.String(length=50), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['review_id'], ['module6_architecture_reviews.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module6_architecture_review_findings_id'), 'module6_architecture_review_findings', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_review_findings_review_id'), 'module6_architecture_review_findings', ['review_id'], unique=False)

    # module6_architecture_review_recommendations
    op.create_table(
        'module6_architecture_review_recommendations',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('review_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('priority', sa.String(length=50), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('estimated_effort', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['review_id'], ['module6_architecture_reviews.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_module6_architecture_review_recommendations_id'), 'module6_architecture_review_recommendations', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_review_recommendations_review_id'), 'module6_architecture_review_recommendations', ['review_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module6_architecture_review_recommendations')
    op.drop_table('module6_architecture_review_findings')
    op.drop_table('module6_architecture_reviews')
