"""module6_architecture_infrastructure

Revision ID: 0042_module6_architecture_infrastructure
Revises: 0041_module6_architecture_system_spec
Create Date: 2026-08-21 20:36:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0042_module6_architecture_infrastructure'
down_revision: Union[str, None] = '0041_module6_architecture_system_spec'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # module6_architecture_infrastructures
    op.create_table(
        'module6_architecture_infrastructures',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('architecture_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('profile', sa.String(length=50), nullable=False),
        sa.Column('fit_score', sa.Integer(), nullable=False),
        sa.Column('estimated_monthly_min', sa.Integer(), nullable=False),
        sa.Column('estimated_monthly_max', sa.Integer(), nullable=False),
        sa.Column('recommendation_data', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('architecture_diagram', sa.Text(), nullable=False),
        sa.Column('deployment_plan', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('security_recommendations', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('scalability_strategy', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('disaster_recovery', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('user_overrides', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['architecture_id'], ['module6_architectures.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('architecture_id', 'profile', name='uq_module6_arch_infra_profile')
    )
    op.create_index(op.f('ix_module6_architecture_infrastructures_id'), 'module6_architecture_infrastructures', ['id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_infrastructures_project_id'), 'module6_architecture_infrastructures', ['project_id'], unique=False)
    op.create_index(op.f('ix_module6_architecture_infrastructures_architecture_id'), 'module6_architecture_infrastructures', ['architecture_id'], unique=False)


def downgrade() -> None:
    op.drop_table('module6_architecture_infrastructures')
