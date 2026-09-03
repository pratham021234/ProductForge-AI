"""persona_ai_fields

Revision ID: 0019_persona_ai_fields
Revises: 0018_customer_research
Create Date: 2026-08-20 19:15:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '0019_persona_ai_fields'
down_revision: Union[str, None] = '0018_customer_research'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add persona_type column (primary / secondary / decision_maker)
    op.add_column('personas', sa.Column('persona_type', sa.String(length=50), nullable=True))
    op.create_index(op.f('ix_personas_persona_type'), 'personas', ['persona_type'], unique=False)

    # Add AI-generated summary
    op.add_column('personas', sa.Column('summary', sa.Text(), nullable=True))

    # Add generated_at timestamp
    op.add_column('personas', sa.Column('generated_at', sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_index(op.f('ix_personas_persona_type'), table_name='personas')
    op.drop_column('personas', 'persona_type')
    op.drop_column('personas', 'summary')
    op.drop_column('personas', 'generated_at')