"""market_gaps_type

Revision ID: 0014_market_gaps_type
Revises: 0013_pricing_intelligence
Create Date: 2026-08-20 11:23:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0014_market_gaps_type'
down_revision: Union[str, None] = '0013_pricing_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # We will add gap_type with a default to satisfy any existing records, then make it not null
    op.add_column('market_gaps', sa.Column('gap_type', sa.String(length=50), nullable=True))
    op.execute("UPDATE market_gaps SET gap_type = 'Opportunity Segments' WHERE gap_type IS NULL")
    op.alter_column('market_gaps', 'gap_type', nullable=False)


def downgrade() -> None:
    op.drop_column('market_gaps', 'gap_type')
