"""journey_mapping

Revision ID: 0022_journey_mapping
Revises: 0021_jtbd_reports
Create Date: 2026-08-21 17:08:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0022_journey_mapping'
down_revision: Union[str, None] = '0021_jtbd_reports'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # user_journey_maps
    op.create_table(
        'user_journey_maps',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False, server_default='User Journey Map'),
        sa.Column('summary', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_user_journey_maps_id'), 'user_journey_maps', ['id'], unique=False)
    op.create_index(op.f('ix_user_journey_maps_project_id'), 'user_journey_maps', ['project_id'], unique=True)

    # user_journey_stages
    op.create_table(
        'user_journey_stages',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('journey_map_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('stage_name', sa.String(length=100), nullable=False),
        sa.Column('position', sa.Integer(), nullable=False),
        sa.Column('goals', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('actions', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('pain_points', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('opportunities', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('emotional_state', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('friction_score', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['journey_map_id'], ['user_journey_maps.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_user_journey_stages_id'), 'user_journey_stages', ['id'], unique=False)
    op.create_index(op.f('ix_user_journey_stages_journey_map_id'), 'user_journey_stages', ['journey_map_id'], unique=False)

    # journey_recommendations
    op.create_table(
        'journey_recommendations',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('journey_map_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('recommendation', sa.Text(), nullable=False),
        sa.Column('priority', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['journey_map_id'], ['user_journey_maps.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_journey_recommendations_id'), 'journey_recommendations', ['id'], unique=False)
    op.create_index(op.f('ix_journey_recommendations_journey_map_id'), 'journey_recommendations', ['journey_map_id'], unique=False)

def downgrade() -> None:
    op.drop_table('journey_recommendations')
    op.drop_table('user_journey_stages')
    op.drop_table('user_journey_maps')
