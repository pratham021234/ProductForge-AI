"""competitor_research

Revision ID: 0011_competitor_research
Revises: 0010_competitor_discovery_agent
Create Date: 2026-08-20 10:35:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0011_competitor_research'
down_revision = '0010_competitor_discovery_agent'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # Create competitor_strengths table
    op.create_table('competitor_strengths',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('competitor_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('strength', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_strengths_competitor_id'), 'competitor_strengths', ['competitor_id'], unique=False)

    # Create competitor_weaknesses table
    op.create_table('competitor_weaknesses',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('competitor_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('weakness', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_weaknesses_competitor_id'), 'competitor_weaknesses', ['competitor_id'], unique=False)

    # Create competitor_ai_features table
    op.create_table('competitor_ai_features',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('competitor_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('feature', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_ai_features_competitor_id'), 'competitor_ai_features', ['competitor_id'], unique=False)

    # Create competitor_integrations table
    op.create_table('competitor_integrations',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('competitor_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('integration', sa.String(length=255), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['competitor_id'], ['competitors.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_competitor_integrations_competitor_id'), 'competitor_integrations', ['competitor_id'], unique=False)

def downgrade() -> None:
    op.drop_index(op.f('ix_competitor_integrations_competitor_id'), table_name='competitor_integrations')
    op.drop_table('competitor_integrations')
    op.drop_index(op.f('ix_competitor_ai_features_competitor_id'), table_name='competitor_ai_features')
    op.drop_table('competitor_ai_features')
    op.drop_index(op.f('ix_competitor_weaknesses_competitor_id'), table_name='competitor_weaknesses')
    op.drop_table('competitor_weaknesses')
    op.drop_index(op.f('ix_competitor_strengths_competitor_id'), table_name='competitor_strengths')
    op.drop_table('competitor_strengths')
