"""module8_ml_infrastructure

Revision ID: 0045
Revises: 0044
Create Date: 2026-08-22

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '0045'
down_revision = '0044_module6_architecture_report'
branch_labels = None
depends_on = None

def upgrade() -> None:
    # ml_models
    op.create_table('ml_models',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('version', sa.String(length=50), nullable=False),
        sa.Column('model_type', sa.String(length=100), nullable=False),
        sa.Column('framework', sa.String(length=100), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='draft'),
        sa.Column('training_dataset', sa.String(length=255), nullable=True),
        sa.Column('metrics_json', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('artifact_path', sa.String(length=500), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name', 'version', name='uq_ml_model_name_version')
    )
    op.create_index(op.f('ix_ml_models_id'), 'ml_models', ['id'], unique=False)

    # ml_predictions
    op.create_table('ml_predictions',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('organization_id', sa.UUID(), nullable=False),
        sa.Column('project_id', sa.UUID(), nullable=True),
        sa.Column('model_id', sa.UUID(), nullable=True),
        sa.Column('prediction_score', sa.Float(), nullable=True),
        sa.Column('confidence_score', sa.Float(), nullable=True),
        sa.Column('risk_level', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['model_id'], ['ml_models.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['organization_id'], ['organizations.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_ml_predictions_id'), 'ml_predictions', ['id'], unique=False)
    op.create_index(op.f('ix_ml_predictions_model_id'), 'ml_predictions', ['model_id'], unique=False)
    op.create_index(op.f('ix_ml_predictions_organization_id'), 'ml_predictions', ['organization_id'], unique=False)
    op.create_index(op.f('ix_ml_predictions_project_id'), 'ml_predictions', ['project_id'], unique=False)

    # prediction_features
    op.create_table('prediction_features',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('prediction_id', sa.UUID(), nullable=False),
        sa.Column('feature_name', sa.String(length=255), nullable=False),
        sa.Column('feature_value', sa.Text(), nullable=False),
        sa.Column('feature_type', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['prediction_id'], ['ml_predictions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_prediction_features_id'), 'prediction_features', ['id'], unique=False)
    op.create_index(op.f('ix_prediction_features_prediction_id'), 'prediction_features', ['prediction_id'], unique=False)

    # prediction_history
    op.create_table('prediction_history',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('prediction_id', sa.UUID(), nullable=False),
        sa.Column('action', sa.String(length=255), nullable=False),
        sa.Column('details', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['prediction_id'], ['ml_predictions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_prediction_history_id'), 'prediction_history', ['id'], unique=False)
    op.create_index(op.f('ix_prediction_history_prediction_id'), 'prediction_history', ['prediction_id'], unique=False)

def downgrade() -> None:
    op.drop_index(op.f('ix_prediction_history_prediction_id'), table_name='prediction_history')
    op.drop_index(op.f('ix_prediction_history_id'), table_name='prediction_history')
    op.drop_table('prediction_history')
    
    op.drop_index(op.f('ix_prediction_features_prediction_id'), table_name='prediction_features')
    op.drop_index(op.f('ix_prediction_features_id'), table_name='prediction_features')
    op.drop_table('prediction_features')
    
    op.drop_index(op.f('ix_ml_predictions_project_id'), table_name='ml_predictions')
    op.drop_index(op.f('ix_ml_predictions_organization_id'), table_name='ml_predictions')
    op.drop_index(op.f('ix_ml_predictions_model_id'), table_name='ml_predictions')
    op.drop_index(op.f('ix_ml_predictions_id'), table_name='ml_predictions')
    op.drop_table('ml_predictions')
    
    op.drop_index(op.f('ix_ml_models_id'), table_name='ml_models')
    op.drop_table('ml_models')
