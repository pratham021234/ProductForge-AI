"""release_planning

Revision ID: 0028_release_planning
Revises: 0027_mvp_scope_builder
Create Date: 2026-08-21 18:07:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0028_release_planning'
down_revision: Union[str, None] = '0027_mvp_scope_builder'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # release_plans
    op.create_table(
        'release_plans',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('planning_method', sa.String(length=50), nullable=False, server_default='ai_deterministic'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_release_plans_id'), 'release_plans', ['id'], unique=False)
    op.create_index(op.f('ix_release_plans_project_id'), 'release_plans', ['project_id'], unique=False)

    # releases
    op.create_table(
        'releases',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('release_plan_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('version', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('goal', sa.Text(), nullable=True),
        sa.Column('start_date', sa.String(length=50), nullable=True),
        sa.Column('target_date', sa.String(length=50), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='planned'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['release_plan_id'], ['release_plans.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_releases_id'), 'releases', ['id'], unique=False)
    op.create_index(op.f('ix_releases_release_plan_id'), 'releases', ['release_plan_id'], unique=False)

    # release_features
    op.create_table(
        'release_features',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('release_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('priority_score', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('estimated_effort', sa.String(length=50), nullable=True),
        sa.Column('sequence', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['feature_id'], ['mvp_features.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['release_id'], ['releases.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_release_features_feature_id'), 'release_features', ['feature_id'], unique=False)
    op.create_index(op.f('ix_release_features_id'), 'release_features', ['id'], unique=False)
    op.create_index(op.f('ix_release_features_release_id'), 'release_features', ['release_id'], unique=False)

    # milestones
    op.create_table(
        'milestones',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('release_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('target_date', sa.String(length=50), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='planned'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['release_id'], ['releases.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_milestones_id'), 'milestones', ['id'], unique=False)
    op.create_index(op.f('ix_milestones_release_id'), 'milestones', ['release_id'], unique=False)

    # sprints
    op.create_table(
        'sprints',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('release_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('sprint_number', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('duration_weeks', sa.Integer(), nullable=False, server_default='2'),
        sa.Column('objective', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['release_id'], ['releases.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_sprints_id'), 'sprints', ['id'], unique=False)
    op.create_index(op.f('ix_sprints_release_id'), 'sprints', ['release_id'], unique=False)


def downgrade() -> None:
    op.drop_table('sprints')
    op.drop_table('milestones')
    op.drop_table('release_features')
    op.drop_table('releases')
    op.drop_table('release_plans')
