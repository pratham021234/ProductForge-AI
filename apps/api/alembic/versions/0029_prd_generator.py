"""prd_generator

Revision ID: 0029_prd_generator
Revises: 0028_release_planning
Create Date: 2026-08-21 18:13:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0029_prd_generator'
down_revision: Union[str, None] = '0028_release_planning'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # prd_documents
    op.create_table(
        'prd_documents',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('version', sa.String(length=50), nullable=False, server_default='1.0'),
        sa.Column('generated_by', sa.String(length=255), nullable=False),
        sa.Column('generated_at', sa.String(length=255), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='draft'),
        sa.Column('markdown_content', sa.Text(), nullable=True),
        sa.Column('pdf_url', sa.Text(), nullable=True),
        sa.Column('docx_url', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_prd_documents_id'), 'prd_documents', ['id'], unique=False)
    op.create_index(op.f('ix_prd_documents_project_id'), 'prd_documents', ['project_id'], unique=False)

    # prd_sections
    op.create_table(
        'prd_sections',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('prd_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('section_name', sa.String(length=255), nullable=False),
        sa.Column('section_order', sa.Integer(), nullable=False),
        sa.Column('content', postgresql.JSON(astext_type=sa.Text()), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['prd_id'], ['prd_documents.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_prd_sections_id'), 'prd_sections', ['id'], unique=False)
    op.create_index(op.f('ix_prd_sections_prd_id'), 'prd_sections', ['prd_id'], unique=False)

    # prd_exports
    op.create_table(
        'prd_exports',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('prd_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('export_type', sa.String(length=50), nullable=False),
        sa.Column('file_path', sa.Text(), nullable=False),
        sa.Column('generated_at', sa.String(length=255), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['prd_id'], ['prd_documents.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_prd_exports_id'), 'prd_exports', ['id'], unique=False)
    op.create_index(op.f('ix_prd_exports_prd_id'), 'prd_exports', ['prd_id'], unique=False)


def downgrade() -> None:
    op.drop_table('prd_exports')
    op.drop_table('prd_sections')
    op.drop_table('prd_documents')
