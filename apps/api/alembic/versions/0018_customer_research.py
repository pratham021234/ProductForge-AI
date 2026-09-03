"""customer_research

Revision ID: 0018_customer_research
Revises: 0017_knowledge_base
Create Date: 2026-08-20 12:41:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '0018_customer_research'
down_revision: Union[str, None] = '0017_knowledge_base'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. customer_research
    op.create_table(
        'customer_research',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('summary', sa.Text(), nullable=True),
        sa.Column('target_customer', sa.String(length=255), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_customer_research_id'), 'customer_research', ['id'], unique=False)
    op.create_index(op.f('ix_customer_research_project_id'), 'customer_research', ['project_id'], unique=True)

    # 2. personas
    op.create_table(
        'personas',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('research_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=True),
        sa.Column('role', sa.String(length=255), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('age_range', sa.String(length=100), nullable=True),
        sa.Column('goals', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('pain_points', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('motivations', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('challenges', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('preferred_tools', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('is_primary', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['research_id'], ['customer_research.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_personas_id'), 'personas', ['id'], unique=False)
    op.create_index(op.f('ix_personas_research_id'), 'personas', ['research_id'], unique=False)

    # 3. jtbd
    op.create_table(
        'jtbd',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('research_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('job_type', sa.String(length=50), nullable=False),
        sa.Column('statement', sa.Text(), nullable=False),
        sa.Column('context', sa.Text(), nullable=True),
        sa.Column('desired_outcome', sa.Text(), nullable=True),
        sa.Column('importance', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['research_id'], ['customer_research.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_jtbd_id'), 'jtbd', ['id'], unique=False)
    op.create_index(op.f('ix_jtbd_research_id'), 'jtbd', ['research_id'], unique=False)

    # 4. user_journeys
    op.create_table(
        'user_journeys',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('research_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('stage', sa.String(length=100), nullable=False),
        sa.Column('stage_order', sa.Integer(), nullable=False),
        sa.Column('customer_goal', sa.Text(), nullable=True),
        sa.Column('customer_actions', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('pain_points', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('opportunities', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['research_id'], ['customer_research.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_user_journeys_id'), 'user_journeys', ['id'], unique=False)
    op.create_index(op.f('ix_user_journeys_research_id'), 'user_journeys', ['research_id'], unique=False)


def downgrade() -> None:
    op.drop_table('user_journeys')
    op.drop_table('jtbd')
    op.drop_table('personas')
    op.drop_table('customer_research')
