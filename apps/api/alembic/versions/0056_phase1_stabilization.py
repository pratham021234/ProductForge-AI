"""phase1_stabilization

Revision ID: 0056_phase1_stabilization
Revises: 7d88ff16a2f5
Create Date: 2026-12-08 11:30:00.000000

Forward-only, non-destructive Phase 1 stabilization migration:
1. Reconciles active ORM tables/columns dropped in revisions 52-54 or never migrated
   (validation_versions, idea_validations columns, report_executive_analyses, ML/dataset
   tables, knowledge_base, competitor/SWOT/positioning/pricing, customer_research/JTBD/journey,
   legacy MVP/PRD/release, module5_mvp_feature_priorities, and module6_architecture*).
2. Adds refresh token rotation tracking columns (session_id, family_id, replaced_by_id).
3. Adds organization_id to primary tenant-owned project-scoped tables, backfills from
   projects.organization_id, and attaches a Postgres consistency trigger.
4. Adds missing FK indexes and hardens audit_logs retention (ON DELETE SET NULL).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "0056_phase1_stabilization"
down_revision: Union[str, None] = "7d88ff16a2f5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


TENANT_TABLES = [
    "idea_validations",
    "validation_versions",
    "reports",
    "competitors",
    "market_gaps",
    "feature_matrices",
    "personas",
    "icps",
    "jtbds",
    "user_journeys",
    "research_insights",
    "roadmap_results",
    "architecture_results",
    "cost_estimations",
    "startup_predictions",
    "pricing_analysis",
]


def _has_table(inspector: sa.Inspector, table_name: str) -> bool:
    return table_name in inspector.get_table_names()


def _cols(inspector: sa.Inspector, table_name: str) -> set[str]:
    if not _has_table(inspector, table_name):
        return set()
    return {c["name"] for c in inspector.get_columns(table_name)}


def _indexes(inspector: sa.Inspector, table_name: str) -> set[str]:
    if not _has_table(inspector, table_name):
        return set()
    return {idx["name"] for idx in inspector.get_indexes(table_name) if idx.get("name")}


def _ensure_index(inspector: sa.Inspector, index_name: str, table_name: str, columns: list[str], unique: bool = False) -> None:
    if index_name not in _indexes(inspector, table_name):
        op.create_index(index_name, table_name, columns, unique=unique)


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    # ------------------------------------------------------------------
    # 1. RefreshToken rotation & session binding columns
    # ------------------------------------------------------------------
    rt_cols = _cols(inspector, "refresh_tokens")
    if "session_id" not in rt_cols:
        op.add_column("refresh_tokens", sa.Column("session_id", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_foreign_key(
            "fk_refresh_tokens_session_id",
            "refresh_tokens",
            "sessions",
            ["session_id"],
            ["id"],
            ondelete="SET NULL",
        )
        op.create_index("ix_refresh_tokens_session_id", "refresh_tokens", ["session_id"], unique=False)
    if "family_id" not in rt_cols:
        op.add_column("refresh_tokens", sa.Column("family_id", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_index("ix_refresh_tokens_family_id", "refresh_tokens", ["family_id"], unique=False)
    if "replaced_by_id" not in rt_cols:
        op.add_column("refresh_tokens", sa.Column("replaced_by_id", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_foreign_key(
            "fk_refresh_tokens_replaced_by_id",
            "refresh_tokens",
            "refresh_tokens",
            ["replaced_by_id"],
            ["id"],
            ondelete="SET NULL",
        )

    # ------------------------------------------------------------------
    # 2. Reconcile IdeaValidation missing columns & ValidationVersion table
    # ------------------------------------------------------------------
    iv_cols = _cols(inspector, "idea_validations")
    if "competition_score" not in iv_cols:
        op.add_column("idea_validations", sa.Column("competition_score", sa.Integer(), nullable=True))
    if "demand_score" not in iv_cols:
        op.add_column("idea_validations", sa.Column("demand_score", sa.Integer(), nullable=True))
    if "confidence_score" not in iv_cols:
        op.add_column("idea_validations", sa.Column("confidence_score", sa.Float(), nullable=True, server_default="0.92"))
    if "current_version_number" not in iv_cols:
        op.add_column("idea_validations", sa.Column("current_version_number", sa.Integer(), nullable=False, server_default="1"))
    if "detailed_metrics" not in iv_cols:
        op.add_column("idea_validations", sa.Column("detailed_metrics", sa.JSON(), nullable=True))

    if not _has_table(inspector, "validation_versions"):
        op.create_table(
            "validation_versions",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("organization_id", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("validation_id", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("version_number", sa.Integer(), nullable=False),
            sa.Column("mode", sa.String(length=50), nullable=False, server_default="standard"),
            sa.Column("validation_score", sa.Integer(), nullable=False),
            sa.Column("market_score", sa.Integer(), nullable=False),
            sa.Column("pain_score", sa.Integer(), nullable=False),
            sa.Column("competition_score", sa.Integer(), nullable=False),
            sa.Column("demand_score", sa.Integer(), nullable=False),
            sa.Column("risk_score", sa.Integer(), nullable=False),
            sa.Column("confidence_score", sa.Float(), nullable=False, server_default="0.92"),
            sa.Column("executive_summary", sa.Text(), nullable=True),
            sa.Column("strengths", sa.JSON(), nullable=True),
            sa.Column("risks", sa.JSON(), nullable=True),
            sa.Column("suggestions", sa.JSON(), nullable=True),
            sa.Column("detailed_metrics", sa.JSON(), nullable=True),
            sa.Column("inputs", sa.JSON(), nullable=True),
            sa.Column("change_summary", sa.Text(), nullable=True),
            sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["created_by"], ["users.id"], ondelete="SET NULL"),
            sa.ForeignKeyConstraint(["organization_id"], ["organizations.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["validation_id"], ["idea_validations.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_validation_versions_id", "validation_versions", ["id"], unique=False)
        op.create_index("ix_validation_versions_organization_id", "validation_versions", ["organization_id"], unique=False)
        op.create_index("ix_validation_versions_project_id", "validation_versions", ["project_id"], unique=False)
        op.create_index("ix_validation_versions_validation_id", "validation_versions", ["validation_id"], unique=False)
        op.create_index("ix_validation_versions_version_number", "validation_versions", ["version_number"], unique=False)

    # ------------------------------------------------------------------
    # 3. Reconcile ReportExecutiveAnalysis
    # ------------------------------------------------------------------
    if not _has_table(inspector, "report_executive_analyses"):
        op.create_table(
            "report_executive_analyses",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("report_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("overall_score", sa.Integer(), nullable=True),
            sa.Column("decision", sa.String(), nullable=True),
            sa.Column("confidence", sa.String(), nullable=True),
            sa.Column("generation_status", sa.String(), nullable=False, server_default="PENDING"),
            sa.Column("executive_summary", sa.Text(), nullable=True),
            sa.Column("score_breakdown", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("opportunities", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("risks", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("strategic_recommendations", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("product_positioning", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("why_product_could_win", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("why_product_could_fail", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("recommended_next_steps", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["report_id"], ["reports.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("report_id"),
        )
        op.create_index("ix_report_executive_analyses_id", "report_executive_analyses", ["id"], unique=False)

    # ------------------------------------------------------------------
    # 4. Reconcile Competitor, FeatureMatrix, Pricing, SWOT & Positioning
    # ------------------------------------------------------------------
    if not _has_table(inspector, "competitor_analyses"):
        op.create_table(
            "competitor_analyses",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False, server_default="PENDING"),
            sa.Column("industry", sa.String(length=100), nullable=True),
            sa.Column("market", sa.String(length=100), nullable=True),
            sa.Column("country", sa.String(length=100), nullable=True),
            sa.Column("summary", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_competitor_analyses_id", "competitor_analyses", ["id"], unique=False)
        op.create_index("ix_competitor_analyses_project_id", "competitor_analyses", ["project_id"], unique=False)

    comp_cols = _cols(inspector, "competitors")
    if "analysis_id" not in comp_cols:
        op.add_column("competitors", sa.Column("analysis_id", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_foreign_key(
            "fk_competitors_analysis_id",
            "competitors",
            "competitor_analyses",
            ["analysis_id"],
            ["id"],
            ondelete="CASCADE",
        )
        op.create_index("ix_competitors_analysis_id", "competitors", ["analysis_id"], unique=False)
    if "target_market" not in comp_cols:
        op.add_column("competitors", sa.Column("target_market", sa.String(length=255), nullable=True))

    if not _has_table(inspector, "competitor_features"):
        op.create_table(
            "competitor_features",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("competitor_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_name", sa.String(length=255), nullable=False),
            sa.Column("feature_category", sa.String(length=100), nullable=True),
            sa.Column("is_supported", sa.Boolean(), nullable=False, server_default=sa.text("false")),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["competitor_id"], ["competitors.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_competitor_features_id", "competitor_features", ["id"], unique=False)
        op.create_index("ix_competitor_features_competitor_id", "competitor_features", ["competitor_id"], unique=False)

    fm_cols = _cols(inspector, "feature_matrices")
    if "status" not in fm_cols:
        op.add_column("feature_matrices", sa.Column("status", sa.String(length=50), nullable=True, server_default="COMPLETED"))
    if bind.dialect.name == "postgresql":
        op.alter_column("feature_matrices", "feature", existing_type=sa.String(length=255), nullable=True)
        op.alter_column("feature_matrices", "competitor_support", existing_type=postgresql.JSONB(astext_type=sa.Text()), nullable=True)

    pa_cols = _cols(inspector, "pricing_analysis")
    if "median_price" not in pa_cols:
        op.add_column("pricing_analysis", sa.Column("median_price", sa.String(length=100), nullable=True))
    if "market_position" not in pa_cols:
        op.add_column("pricing_analysis", sa.Column("market_position", sa.Text(), nullable=True))
    if "generated_at" not in pa_cols:
        op.add_column("pricing_analysis", sa.Column("generated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=True))

    if not _has_table(inspector, "competitor_pricing"):
        op.create_table(
            "competitor_pricing",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("competitor_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("plan_name", sa.String(length=100), nullable=False),
            sa.Column("pricing_model", sa.String(length=100), nullable=True),
            sa.Column("monthly_price", sa.Numeric(10, 2), nullable=True),
            sa.Column("annual_price", sa.Numeric(10, 2), nullable=True),
            sa.Column("currency", sa.String(length=10), nullable=False, server_default="USD"),
            sa.Column("free_trial", sa.Boolean(), nullable=False, server_default=sa.text("false")),
            sa.Column("freemium", sa.Boolean(), nullable=False, server_default=sa.text("false")),
            sa.Column("target_segment", sa.String(length=100), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["competitor_id"], ["competitors.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_competitor_pricing_id", "competitor_pricing", ["id"], unique=False)
        op.create_index("ix_competitor_pricing_project_id", "competitor_pricing", ["project_id"], unique=False)
        op.create_index("ix_competitor_pricing_competitor_id", "competitor_pricing", ["competitor_id"], unique=False)

    if not _has_table(inspector, "pricing_snapshots"):
        op.create_table(
            "pricing_snapshots",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("competitor_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("snapshot_date", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("monthly_price", sa.Numeric(10, 2), nullable=True),
            sa.Column("annual_price", sa.Numeric(10, 2), nullable=True),
            sa.Column("notes", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["competitor_id"], ["competitors.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_pricing_snapshots_id", "pricing_snapshots", ["id"], unique=False)
        op.create_index("ix_pricing_snapshots_competitor_id", "pricing_snapshots", ["competitor_id"], unique=False)

    if not _has_table(inspector, "swot_analyses"):
        op.create_table(
            "swot_analyses",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("competitor_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("summary", sa.Text(), nullable=True),
            sa.Column("generated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["competitor_id"], ["competitors.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_swot_analyses_id", "swot_analyses", ["id"], unique=False)
        op.create_index("ix_swot_analyses_project_id", "swot_analyses", ["project_id"], unique=False)
        op.create_index("ix_swot_analyses_competitor_id", "swot_analyses", ["competitor_id"], unique=False)

    if not _has_table(inspector, "swot_items"):
        op.create_table(
            "swot_items",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("swot_analysis_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("category", sa.String(length=20), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=True),
            sa.Column("impact_level", sa.String(length=50), nullable=False, server_default="MEDIUM"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["swot_analysis_id"], ["swot_analyses.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_swot_items_id", "swot_items", ["id"], unique=False)
        op.create_index("ix_swot_items_swot_analysis_id", "swot_items", ["swot_analysis_id"], unique=False)

    if not _has_table(inspector, "positioning_reports"):
        op.create_table(
            "positioning_reports",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("executive_summary", sa.Text(), nullable=True),
            sa.Column("value_proposition", sa.Text(), nullable=True),
            sa.Column("target_segment", sa.String(length=255), nullable=True),
            sa.Column("generated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_positioning_reports_id", "positioning_reports", ["id"], unique=False)
        op.create_index("ix_positioning_reports_project_id", "positioning_reports", ["project_id"], unique=True)

    for tbl, col in [
        ("competitive_advantages", "positioning_report_id"),
        ("differentiators", "positioning_report_id"),
        ("market_positions", "positioning_report_id"),
        ("competitive_moats", "positioning_report_id"),
    ]:
        if not _has_table(inspector, tbl):
            if tbl == "competitive_advantages":
                op.create_table(
                    tbl,
                    sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("positioning_report_id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("title", sa.String(length=255), nullable=False),
                    sa.Column("description", sa.Text(), nullable=False),
                    sa.Column("score", sa.Numeric(3, 1), nullable=False, server_default="0.0"),
                    sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.ForeignKeyConstraint(["positioning_report_id"], ["positioning_reports.id"], ondelete="CASCADE"),
                    sa.PrimaryKeyConstraint("id"),
                )
            elif tbl == "differentiators":
                op.create_table(
                    tbl,
                    sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("positioning_report_id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("feature", sa.String(length=255), nullable=False),
                    sa.Column("description", sa.Text(), nullable=False),
                    sa.Column("uniqueness_score", sa.Numeric(3, 1), nullable=False, server_default="0.0"),
                    sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.ForeignKeyConstraint(["positioning_report_id"], ["positioning_reports.id"], ondelete="CASCADE"),
                    sa.PrimaryKeyConstraint("id"),
                )
            elif tbl == "market_positions":
                op.create_table(
                    tbl,
                    sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("positioning_report_id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("position_category", sa.String(length=255), nullable=False),
                    sa.Column("description", sa.Text(), nullable=False),
                    sa.Column("confidence_score", sa.Numeric(3, 1), nullable=False, server_default="0.0"),
                    sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.ForeignKeyConstraint(["positioning_report_id"], ["positioning_reports.id"], ondelete="CASCADE"),
                    sa.PrimaryKeyConstraint("id"),
                )
            else:
                op.create_table(
                    tbl,
                    sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("positioning_report_id", postgresql.UUID(as_uuid=True), nullable=False),
                    sa.Column("moat_type", sa.String(length=100), nullable=False),
                    sa.Column("description", sa.Text(), nullable=False),
                    sa.Column("strength_score", sa.Numeric(3, 1), nullable=False, server_default="0.0"),
                    sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
                    sa.ForeignKeyConstraint(["positioning_report_id"], ["positioning_reports.id"], ondelete="CASCADE"),
                    sa.PrimaryKeyConstraint("id"),
                )
            op.create_index(f"ix_{tbl}_id", tbl, ["id"], unique=False)
            op.create_index(f"ix_{tbl}_{col}", tbl, [col], unique=False)

    # ------------------------------------------------------------------
    # 5. Reconcile Knowledge Base tables
    # ------------------------------------------------------------------
    if not _has_table(inspector, "knowledge_documents"):
        op.create_table(
            "knowledge_documents",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("organization_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("uploaded_by", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("file_name", sa.String(length=255), nullable=False),
            sa.Column("file_type", sa.String(length=50), nullable=False),
            sa.Column("file_size", sa.Integer(), nullable=False),
            sa.Column("source_type", sa.String(length=50), nullable=False, server_default="upload"),
            sa.Column("status", sa.String(length=50), nullable=False, server_default="pending"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["organization_id"], ["organizations.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["uploaded_by"], ["users.id"], ondelete="SET NULL"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_knowledge_documents_id", "knowledge_documents", ["id"], unique=False)
        op.create_index("ix_knowledge_documents_organization_id", "knowledge_documents", ["organization_id"], unique=False)
        op.create_index("ix_knowledge_documents_project_id", "knowledge_documents", ["project_id"], unique=False)

    if not _has_table(inspector, "document_chunks"):
        op.create_table(
            "document_chunks",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("document_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("chunk_index", sa.Integer(), nullable=False),
            sa.Column("content", sa.Text(), nullable=False),
            sa.Column("token_count", sa.Integer(), nullable=False),
            sa.Column("vector_id", sa.String(length=255), nullable=True),
            sa.Column("metadata", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["document_id"], ["knowledge_documents.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_document_chunks_id", "document_chunks", ["id"], unique=False)
        op.create_index("ix_document_chunks_document_id", "document_chunks", ["document_id"], unique=False)

    if not _has_table(inspector, "ai_conversations"):
        op.create_table(
            "ai_conversations",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_ai_conversations_id", "ai_conversations", ["id"], unique=False)
        op.create_index("ix_ai_conversations_project_id", "ai_conversations", ["project_id"], unique=False)
        op.create_index("ix_ai_conversations_user_id", "ai_conversations", ["user_id"], unique=False)

    if not _has_table(inspector, "ai_messages"):
        op.create_table(
            "ai_messages",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("conversation_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("role", sa.String(length=50), nullable=False),
            sa.Column("content", sa.Text(), nullable=False),
            sa.Column("sources", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["conversation_id"], ["ai_conversations.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_ai_messages_id", "ai_messages", ["id"], unique=False)
        op.create_index("ix_ai_messages_conversation_id", "ai_messages", ["conversation_id"], unique=False)

    # ------------------------------------------------------------------
    # 6. Reconcile Customer Research, ICP, JTBD, Journey Mapping tables
    # ------------------------------------------------------------------
    if not _has_table(inspector, "customer_research"):
        op.create_table(
            "customer_research",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("target_audience", sa.Text(), nullable=True),
            sa.Column("market_segment", sa.String(length=255), nullable=True),
            sa.Column("summary", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_customer_research_id", "customer_research", ["id"], unique=False)
        op.create_index("ix_customer_research_project_id", "customer_research", ["project_id"], unique=True)

    if not _has_table(inspector, "research_personas"):
        op.create_table(
            "research_personas",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("research_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("name", sa.String(length=255), nullable=False),
            sa.Column("role", sa.String(length=255), nullable=True),
            sa.Column("age_range", sa.String(length=50), nullable=True),
            sa.Column("persona_type", sa.String(length=50), nullable=True),
            sa.Column("description", sa.Text(), nullable=True),
            sa.Column("summary", sa.Text(), nullable=True),
            sa.Column("goals", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("pain_points", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("motivations", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("challenges", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("preferred_tools", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("is_primary", sa.Boolean(), nullable=False, server_default=sa.text("false")),
            sa.Column("generated_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["research_id"], ["customer_research.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_research_personas_id", "research_personas", ["id"], unique=False)
        op.create_index("ix_research_personas_research_id", "research_personas", ["research_id"], unique=False)
        op.create_index("ix_research_personas_persona_type", "research_personas", ["persona_type"], unique=False)

    if not _has_table(inspector, "research_jtbd"):
        op.create_table(
            "research_jtbd",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("research_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("job_statement", sa.Text(), nullable=False),
            sa.Column("desired_outcome", sa.Text(), nullable=True),
            sa.Column("context", sa.Text(), nullable=True),
            sa.Column("priority_score", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["research_id"], ["customer_research.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_research_jtbd_id", "research_jtbd", ["id"], unique=False)
        op.create_index("ix_research_jtbd_research_id", "research_jtbd", ["research_id"], unique=False)

    if not _has_table(inspector, "research_user_journeys"):
        op.create_table(
            "research_user_journeys",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("research_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("stage", sa.String(length=100), nullable=False),
            sa.Column("stage_order", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("customer_goal", sa.Text(), nullable=True),
            sa.Column("customer_actions", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("pain_points", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("opportunities", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["research_id"], ["customer_research.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_research_user_journeys_id", "research_user_journeys", ["id"], unique=False)
        op.create_index("ix_research_user_journeys_research_id", "research_user_journeys", ["research_id"], unique=False)

    if not _has_table(inspector, "customer_icps"):
        op.create_table(
            "customer_icps",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("version", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("industry", sa.String(length=255), nullable=True),
            sa.Column("customer_segment", sa.String(length=255), nullable=True),
            sa.Column("company_size", sa.String(length=255), nullable=True),
            sa.Column("revenue_range", sa.String(length=255), nullable=True),
            sa.Column("geography", sa.String(length=255), nullable=True),
            sa.Column("buyer_type", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("primary_goals", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("pain_points", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("buying_triggers", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("decision_makers", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("budget_authority", sa.Text(), nullable=True),
            sa.Column("acquisition_channels", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("messaging_angles", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("positioning_statement", sa.Text(), nullable=True),
            sa.Column("icp_score", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("summary", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_customer_icps_id", "customer_icps", ["id"], unique=False)
        op.create_index("ix_customer_icps_project_id", "customer_icps", ["project_id"], unique=False)

    if not _has_table(inspector, "jtbd_reports"):
        op.create_table(
            "jtbd_reports",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("core_jobs", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("functional_jobs", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("emotional_jobs", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("social_jobs", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("pain_points", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("desired_outcomes", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("forces_of_progress", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("recommendations", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("version", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_jtbd_reports_id", "jtbd_reports", ["id"], unique=False)
        op.create_index("ix_jtbd_reports_project_id", "jtbd_reports", ["project_id"], unique=True)

    if not _has_table(inspector, "user_journey_maps"):
        op.create_table(
            "user_journey_maps",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("summary", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_user_journey_maps_id", "user_journey_maps", ["id"], unique=False)
        op.create_index("ix_user_journey_maps_project_id", "user_journey_maps", ["project_id"], unique=True)

    if not _has_table(inspector, "user_journey_stages"):
        op.create_table(
            "user_journey_stages",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("journey_map_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("stage_order", sa.Integer(), nullable=False),
            sa.Column("stage_name", sa.String(length=100), nullable=False),
            sa.Column("user_goals", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("actions", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("touchpoints", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("thoughts", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("emotion_score", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("friction_points", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("opportunities", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["journey_map_id"], ["user_journey_maps.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_user_journey_stages_id", "user_journey_stages", ["id"], unique=False)
        op.create_index("ix_user_journey_stages_journey_map_id", "user_journey_stages", ["journey_map_id"], unique=False)

    if not _has_table(inspector, "journey_recommendations"):
        op.create_table(
            "journey_recommendations",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("journey_map_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("stage_name", sa.String(length=100), nullable=True),
            sa.Column("recommendation", sa.Text(), nullable=False),
            sa.Column("impact_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["journey_map_id"], ["user_journey_maps.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_journey_recommendations_id", "journey_recommendations", ["id"], unique=False)
        op.create_index("ix_journey_recommendations_journey_map_id", "journey_recommendations", ["journey_map_id"], unique=False)

    # ------------------------------------------------------------------
    # 7. Reconcile MVP / Planning / Module5 tables
    # ------------------------------------------------------------------
    mvp_cols = _cols(inspector, "mvp_plans")
    if "organization_id" not in mvp_cols:
        op.add_column("mvp_plans", sa.Column("organization_id", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_foreign_key("fk_mvp_plans_organization_id", "mvp_plans", "organizations", ["organization_id"], ["id"], ondelete="CASCADE")
        op.create_index("ix_mvp_plans_organization_id", "mvp_plans", ["organization_id"], unique=False)
    if "title" not in mvp_cols:
        op.add_column("mvp_plans", sa.Column("title", sa.String(length=255), nullable=True))
    if "description" not in mvp_cols:
        op.add_column("mvp_plans", sa.Column("description", sa.Text(), nullable=True))
    if "status" not in mvp_cols:
        op.add_column("mvp_plans", sa.Column("status", sa.String(length=50), nullable=False, server_default="draft"))
        op.create_index("ix_mvp_plans_status", "mvp_plans", ["status"], unique=False)
    if "version" not in mvp_cols:
        op.add_column("mvp_plans", sa.Column("version", sa.Integer(), nullable=False, server_default="1"))
    if "created_by" not in mvp_cols:
        op.add_column("mvp_plans", sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_foreign_key("fk_mvp_plans_created_by", "mvp_plans", "users", ["created_by"], ["id"], ondelete="SET NULL")

    if not _has_table(inspector, "feature_groups"):
        op.create_table(
            "feature_groups",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("mvp_plan_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("name", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=True),
            sa.Column("display_order", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["mvp_plan_id"], ["mvp_plans.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_feature_groups_id", "feature_groups", ["id"], unique=False)
        op.create_index("ix_feature_groups_mvp_plan_id", "feature_groups", ["mvp_plan_id"], unique=False)

    if not _has_table(inspector, "mvp_features"):
        op.create_table(
            "mvp_features",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("group_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_group_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=True),
            sa.Column("priority", sa.String(length=50), nullable=False, server_default="medium"),
            sa.Column("estimated_effort", sa.String(length=50), nullable=True),
            sa.Column("notes", sa.Text(), nullable=True),
            sa.Column("display_order", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["feature_group_id"], ["feature_groups.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["group_id"], ["feature_groups.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_mvp_features_id", "mvp_features", ["id"], unique=False)
        op.create_index("ix_mvp_features_group_id", "mvp_features", ["group_id"], unique=False)
        op.create_index("ix_mvp_features_feature_group_id", "mvp_features", ["feature_group_id"], unique=False)

    if not _has_table(inspector, "feature_extractions"):
        op.create_table(
            "feature_extractions",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("generation_status", sa.String(length=50), nullable=False, server_default="completed"),
            sa.Column("generated_at", sa.String(length=255), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["created_by"], ["users.id"], ondelete="SET NULL"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_feature_extractions_id", "feature_extractions", ["id"], unique=False)
        op.create_index("ix_feature_extractions_project_id", "feature_extractions", ["project_id"], unique=True)
        op.create_index("ix_feature_extractions_generation_status", "feature_extractions", ["generation_status"], unique=False)

    if not _has_table(inspector, "extracted_features"):
        op.create_table(
            "extracted_features",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("extraction_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_name", sa.String(length=255), nullable=False),
            sa.Column("feature_description", sa.Text(), nullable=False),
            sa.Column("feature_category", sa.String(length=100), nullable=False),
            sa.Column("business_value", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("user_value", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("innovation_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("confidence_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("reasoning", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["extraction_id"], ["feature_extractions.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_extracted_features_id", "extracted_features", ["id"], unique=False)
        op.create_index("ix_extracted_features_extraction_id", "extracted_features", ["extraction_id"], unique=False)
        op.create_index("ix_extracted_features_feature_category", "extracted_features", ["feature_category"], unique=False)

    if not _has_table(inspector, "feature_prioritizations"):
        op.create_table(
            "feature_prioritizations",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("reach_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("impact_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("confidence_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("effort_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("ease_score", sa.Integer(), nullable=False, server_default="5"),
            sa.Column("rice_score", sa.Float(), nullable=False, server_default="0.0"),
            sa.Column("ice_score", sa.Float(), nullable=False, server_default="0.0"),
            sa.Column("moscow_category", sa.String(length=50), nullable=False, server_default="Could Have"),
            sa.Column("priority_rank", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["feature_id"], ["mvp_features.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_feature_prioritizations_id", "feature_prioritizations", ["id"], unique=False)
        op.create_index("ix_feature_prioritizations_project_id", "feature_prioritizations", ["project_id"], unique=False)
        op.create_index("ix_feature_prioritizations_feature_id", "feature_prioritizations", ["feature_id"], unique=True)

    if not _has_table(inspector, "mvp_scopes"):
        op.create_table(
            "mvp_scopes",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("generated_at", sa.String(length=255), nullable=True),
            sa.Column("insights", sa.JSON(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_mvp_scopes_id", "mvp_scopes", ["id"], unique=False)
        op.create_index("ix_mvp_scopes_project_id", "mvp_scopes", ["project_id"], unique=True)

    if not _has_table(inspector, "scope_feature_decisions"):
        op.create_table(
            "scope_feature_decisions",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("scope_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("decision", sa.String(length=50), nullable=False),
            sa.Column("reason", sa.Text(), nullable=False),
            sa.Column("priority_score", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["feature_id"], ["mvp_features.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["scope_id"], ["mvp_scopes.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_scope_feature_decisions_id", "scope_feature_decisions", ["id"], unique=False)
        op.create_index("ix_scope_feature_decisions_scope_id", "scope_feature_decisions", ["scope_id"], unique=False)
        op.create_index("ix_scope_feature_decisions_feature_id", "scope_feature_decisions", ["feature_id"], unique=True)
        op.create_index("ix_scope_feature_decisions_decision", "scope_feature_decisions", ["decision"], unique=False)

    if not _has_table(inspector, "release_plans"):
        op.create_table(
            "release_plans",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=True),
            sa.Column("planning_method", sa.String(length=50), nullable=False, server_default="ai_deterministic"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_release_plans_id", "release_plans", ["id"], unique=False)
        op.create_index("ix_release_plans_project_id", "release_plans", ["project_id"], unique=False)

    if not _has_table(inspector, "releases"):
        op.create_table(
            "releases",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("release_plan_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("version", sa.String(length=50), nullable=False),
            sa.Column("name", sa.String(length=255), nullable=False),
            sa.Column("goal", sa.Text(), nullable=True),
            sa.Column("start_date", sa.String(length=50), nullable=True),
            sa.Column("target_date", sa.String(length=50), nullable=True),
            sa.Column("status", sa.String(length=50), nullable=False, server_default="planned"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["release_plan_id"], ["release_plans.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_releases_id", "releases", ["id"], unique=False)
        op.create_index("ix_releases_release_plan_id", "releases", ["release_plan_id"], unique=False)

    if not _has_table(inspector, "release_features"):
        op.create_table(
            "release_features",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("release_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("priority_score", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("estimated_effort", sa.String(length=50), nullable=True),
            sa.Column("sequence", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["feature_id"], ["mvp_features.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["release_id"], ["releases.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_release_features_id", "release_features", ["id"], unique=False)
        op.create_index("ix_release_features_release_id", "release_features", ["release_id"], unique=False)
        op.create_index("ix_release_features_feature_id", "release_features", ["feature_id"], unique=False)

    if not _has_table(inspector, "milestones"):
        op.create_table(
            "milestones",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("release_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=True),
            sa.Column("target_date", sa.String(length=50), nullable=True),
            sa.Column("status", sa.String(length=50), nullable=False, server_default="planned"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["release_id"], ["releases.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_milestones_id", "milestones", ["id"], unique=False)
        op.create_index("ix_milestones_release_id", "milestones", ["release_id"], unique=False)

    if not _has_table(inspector, "sprints"):
        op.create_table(
            "sprints",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("release_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("sprint_number", sa.Integer(), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("duration_weeks", sa.Integer(), nullable=False, server_default="2"),
            sa.Column("objective", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["release_id"], ["releases.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_sprints_id", "sprints", ["id"], unique=False)
        op.create_index("ix_sprints_release_id", "sprints", ["release_id"], unique=False)

    if not _has_table(inspector, "prd_documents"):
        op.create_table(
            "prd_documents",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("version", sa.String(length=50), nullable=False, server_default="v1.0"),
            sa.Column("generated_by", sa.String(length=255), nullable=False, server_default="AI Chief Product Officer"),
            sa.Column("generated_at", sa.String(length=255), nullable=True),
            sa.Column("status", sa.String(length=50), nullable=False, server_default="draft"),
            sa.Column("markdown_content", sa.Text(), nullable=True),
            sa.Column("pdf_url", sa.Text(), nullable=True),
            sa.Column("docx_url", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_prd_documents_id", "prd_documents", ["id"], unique=False)
        op.create_index("ix_prd_documents_project_id", "prd_documents", ["project_id"], unique=False)

    if not _has_table(inspector, "prd_sections"):
        op.create_table(
            "prd_sections",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("prd_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("section_name", sa.String(length=255), nullable=False),
            sa.Column("section_order", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("content", sa.JSON(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["prd_id"], ["prd_documents.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_prd_sections_id", "prd_sections", ["id"], unique=False)
        op.create_index("ix_prd_sections_prd_id", "prd_sections", ["prd_id"], unique=False)

    if not _has_table(inspector, "prd_exports"):
        op.create_table(
            "prd_exports",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("prd_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("export_type", sa.String(length=50), nullable=False),
            sa.Column("file_path", sa.Text(), nullable=False),
            sa.Column("generated_at", sa.String(length=255), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["prd_id"], ["prd_documents.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_prd_exports_id", "prd_exports", ["id"], unique=False)
        op.create_index("ix_prd_exports_prd_id", "prd_exports", ["prd_id"], unique=False)

    if not _has_table(inspector, "module5_mvp_feature_priorities"):
        op.create_table(
            "module5_mvp_feature_priorities",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_candidate_id", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("rice_score", sa.Float(), nullable=True),
            sa.Column("ice_score", sa.Float(), nullable=True),
            sa.Column("moscow_category", sa.String(length=50), nullable=True),
            sa.Column("priority_rank", sa.Integer(), nullable=True),
            sa.Column("notes", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["feature_candidate_id"], ["module5_feature_candidates.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module5_mvp_feature_priorities_id", "module5_mvp_feature_priorities", ["id"], unique=False)
        op.create_index("ix_module5_mvp_feature_priorities_feature_candidate_id", "module5_mvp_feature_priorities", ["feature_candidate_id"], unique=True)

    # ------------------------------------------------------------------
    # 8. Reconcile Module 6 Architecture tables (dropped in 4dc9004bd5e7)
    # ------------------------------------------------------------------
    if not _has_table(inspector, "module6_architectures"):
        op.create_table(
            "module6_architectures",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("version", sa.String(length=50), nullable=False),
            sa.Column("description", sa.Text(), nullable=True),
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
            sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["created_by"], ["users.id"], ondelete="SET NULL"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("project_id", "version", name="uq_module6_architecture_version_per_project"),
        )
        op.create_index("ix_module6_architectures_id", "module6_architectures", ["id"], unique=False)
        op.create_index("ix_module6_architectures_project_id", "module6_architectures", ["project_id"], unique=False)

    if not _has_table(inspector, "module6_architecture_stacks"):
        op.create_table(
            "module6_architecture_stacks",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("industry", sa.String(length=255), nullable=False),
            sa.Column("project_type", sa.String(length=255), nullable=False),
            sa.Column("expected_users", sa.String(length=255), nullable=False),
            sa.Column("budget", sa.String(length=255), nullable=False),
            sa.Column("team_size", sa.String(length=255), nullable=False),
            sa.Column("product_description", sa.Text(), nullable=True),
            sa.Column("ai_requirements", sa.String(length=255), nullable=True),
            sa.Column("scale_requirements", sa.String(length=255), nullable=True),
            sa.Column("compliance_requirements", sa.String(length=255), nullable=True),
            sa.Column("recommendation", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("confidence_score", sa.Float(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_stacks_id", "module6_architecture_stacks", ["id"], unique=False)
        op.create_index("ix_module6_architecture_stacks_project_id", "module6_architecture_stacks", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_stacks_architecture_id", "module6_architecture_stacks", ["architecture_id"], unique=True)

    if not _has_table(inspector, "module6_architecture_schemas"):
        op.create_table(
            "module6_architecture_schemas",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("additional_requirements", sa.Text(), nullable=True),
            sa.Column("schema_json", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("sql_ddl", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_schemas_id", "module6_architecture_schemas", ["id"], unique=False)
        op.create_index("ix_module6_architecture_schemas_project_id", "module6_architecture_schemas", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_schemas_architecture_id", "module6_architecture_schemas", ["architecture_id"], unique=True)

    if not _has_table(inspector, "module6_architecture_er_diagrams"):
        op.create_table(
            "module6_architecture_er_diagrams",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("mermaid_code", sa.Text(), nullable=False),
            sa.Column("diagram_metadata", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_er_diagrams_id", "module6_architecture_er_diagrams", ["id"], unique=False)
        op.create_index("ix_module6_architecture_er_diagrams_project_id", "module6_architecture_er_diagrams", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_er_diagrams_architecture_id", "module6_architecture_er_diagrams", ["architecture_id"], unique=True)

    if not _has_table(inspector, "module6_architecture_api_specs"):
        op.create_table(
            "module6_architecture_api_specs",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("openapi_version", sa.String(length=20), nullable=False, server_default="3.1.0"),
            sa.Column("specification_json", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_api_specs_id", "module6_architecture_api_specs", ["id"], unique=False)
        op.create_index("ix_module6_architecture_api_specs_project_id", "module6_architecture_api_specs", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_api_specs_architecture_id", "module6_architecture_api_specs", ["architecture_id"], unique=True)

    if not _has_table(inspector, "module6_architecture_system_specs"):
        op.create_table(
            "module6_architecture_system_specs",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_json", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("mermaid_code", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_system_specs_id", "module6_architecture_system_specs", ["id"], unique=False)
        op.create_index("ix_module6_architecture_system_specs_project_id", "module6_architecture_system_specs", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_system_specs_architecture_id", "module6_architecture_system_specs", ["architecture_id"], unique=True)

    if not _has_table(inspector, "module6_architecture_infrastructures"):
        op.create_table(
            "module6_architecture_infrastructures",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("profile", sa.String(length=50), nullable=False),
            sa.Column("fit_score", sa.Integer(), nullable=False),
            sa.Column("estimated_monthly_min", sa.Integer(), nullable=False),
            sa.Column("estimated_monthly_max", sa.Integer(), nullable=False),
            sa.Column("recommendation_data", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("architecture_diagram", sa.Text(), nullable=False),
            sa.Column("deployment_plan", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("security_recommendations", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("scalability_strategy", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("disaster_recovery", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("user_overrides", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("architecture_id", "profile", name="uq_module6_arch_infra_profile"),
        )
        op.create_index("ix_module6_architecture_infrastructures_id", "module6_architecture_infrastructures", ["id"], unique=False)
        op.create_index("ix_module6_architecture_infrastructures_project_id", "module6_architecture_infrastructures", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_infrastructures_architecture_id", "module6_architecture_infrastructures", ["architecture_id"], unique=False)

    if not _has_table(inspector, "module6_architecture_reviews"):
        op.create_table(
            "module6_architecture_reviews",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("security_score", sa.Integer(), nullable=False),
            sa.Column("scalability_score", sa.Integer(), nullable=False),
            sa.Column("reliability_score", sa.Integer(), nullable=False),
            sa.Column("performance_score", sa.Integer(), nullable=False),
            sa.Column("infrastructure_score", sa.Integer(), nullable=False),
            sa.Column("ai_safety_score", sa.Integer(), nullable=False),
            sa.Column("overall_score", sa.Integer(), nullable=False),
            sa.Column("confidence", sa.String(length=50), nullable=False),
            sa.Column("summary", sa.Text(), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_reviews_id", "module6_architecture_reviews", ["id"], unique=False)
        op.create_index("ix_module6_architecture_reviews_project_id", "module6_architecture_reviews", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_reviews_architecture_id", "module6_architecture_reviews", ["architecture_id"], unique=False)

    if not _has_table(inspector, "module6_architecture_review_findings"):
        op.create_table(
            "module6_architecture_review_findings",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("review_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("rule_id", sa.String(length=100), nullable=True),
            sa.Column("category", sa.String(length=100), nullable=False),
            sa.Column("severity", sa.String(length=50), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=False),
            sa.Column("impact", sa.Text(), nullable=False),
            sa.Column("recommendation_text", sa.Text(), nullable=False),
            sa.Column("effort", sa.String(length=50), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["review_id"], ["module6_architecture_reviews.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_review_findings_id", "module6_architecture_review_findings", ["id"], unique=False)
        op.create_index("ix_module6_architecture_review_findings_review_id", "module6_architecture_review_findings", ["review_id"], unique=False)

    if not _has_table(inspector, "module6_architecture_review_recommendations"):
        op.create_table(
            "module6_architecture_review_recommendations",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("review_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("description", sa.Text(), nullable=False),
            sa.Column("priority", sa.String(length=50), nullable=False),
            sa.Column("category", sa.String(length=100), nullable=False),
            sa.Column("estimated_effort", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["review_id"], ["module6_architecture_reviews.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_review_recommendations_id", "module6_architecture_review_recommendations", ["id"], unique=False)
        op.create_index("ix_module6_architecture_review_recommendations_review_id", "module6_architecture_review_recommendations", ["review_id"], unique=False)

    if not _has_table(inspector, "module6_architecture_reports"):
        op.create_table(
            "module6_architecture_reports",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("architecture_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("version", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False, server_default="generated"),
            sa.Column("json_content", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("markdown_content", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["architecture_id"], ["module6_architectures.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_module6_architecture_reports_id", "module6_architecture_reports", ["id"], unique=False)
        op.create_index("ix_module6_architecture_reports_project_id", "module6_architecture_reports", ["project_id"], unique=False)
        op.create_index("ix_module6_architecture_reports_architecture_id", "module6_architecture_reports", ["architecture_id"], unique=False)

    # ------------------------------------------------------------------
    # 9. Reconcile ML & Dataset tables (dropped in e23fe707955d or unmigrated)
    # ------------------------------------------------------------------
    if not _has_table(inspector, "ml_models"):
        op.create_table(
            "ml_models",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("name", sa.String(length=255), nullable=False),
            sa.Column("version", sa.String(length=50), nullable=False),
            sa.Column("model_type", sa.String(length=100), nullable=False),
            sa.Column("framework", sa.String(length=100), nullable=False),
            sa.Column("status", sa.String(length=50), nullable=False, server_default="draft"),
            sa.Column("training_dataset", sa.String(length=255), nullable=True),
            sa.Column("metrics_json", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("artifact_path", sa.String(length=500), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("name", "version", name="uq_ml_model_name_version"),
        )
        op.create_index("ix_ml_models_id", "ml_models", ["id"], unique=False)

    if not _has_table(inspector, "ml_predictions"):
        op.create_table(
            "ml_predictions",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("organization_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("model_id", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("prediction_score", sa.Float(), nullable=True),
            sa.Column("confidence_score", sa.Float(), nullable=True),
            sa.Column("risk_level", sa.String(length=50), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["model_id"], ["ml_models.id"], ondelete="SET NULL"),
            sa.ForeignKeyConstraint(["organization_id"], ["organizations.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_ml_predictions_id", "ml_predictions", ["id"], unique=False)
        op.create_index("ix_ml_predictions_model_id", "ml_predictions", ["model_id"], unique=False)
        op.create_index("ix_ml_predictions_organization_id", "ml_predictions", ["organization_id"], unique=False)
        op.create_index("ix_ml_predictions_project_id", "ml_predictions", ["project_id"], unique=False)

    if not _has_table(inspector, "prediction_features"):
        op.create_table(
            "prediction_features",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("prediction_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_name", sa.String(length=255), nullable=False),
            sa.Column("feature_value", sa.Text(), nullable=False),
            sa.Column("feature_type", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["prediction_id"], ["ml_predictions.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_prediction_features_id", "prediction_features", ["id"], unique=False)
        op.create_index("ix_prediction_features_prediction_id", "prediction_features", ["prediction_id"], unique=False)

    if not _has_table(inspector, "prediction_history"):
        op.create_table(
            "prediction_history",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("prediction_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("action", sa.String(length=255), nullable=False),
            sa.Column("details", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["prediction_id"], ["ml_predictions.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_prediction_history_id", "prediction_history", ["id"], unique=False)
        op.create_index("ix_prediction_history_prediction_id", "prediction_history", ["prediction_id"], unique=False)

    if not _has_table(inspector, "dataset_uploads"):
        op.create_table(
            "dataset_uploads",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("organization_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("filename", sa.String(length=255), nullable=False),
            sa.Column("original_format", sa.String(length=50), nullable=False),
            sa.Column("total_rows", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("valid_rows", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("invalid_rows", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("upload_status", sa.String(length=50), nullable=False, server_default="pending"),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["organization_id"], ["organizations.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_dataset_uploads_id", "dataset_uploads", ["id"], unique=False)
        op.create_index("ix_dataset_uploads_organization_id", "dataset_uploads", ["organization_id"], unique=False)
        op.create_index("ix_dataset_uploads_project_id", "dataset_uploads", ["project_id"], unique=False)

    if not _has_table(inspector, "processed_datasets"):
        op.create_table(
            "processed_datasets",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("dataset_upload_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("processed_file_path", sa.String(length=500), nullable=False),
            sa.Column("preprocessing_steps", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("feature_count", sa.Integer(), nullable=False),
            sa.Column("row_count", sa.Integer(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["dataset_upload_id"], ["dataset_uploads.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_processed_datasets_id", "processed_datasets", ["id"], unique=False)
        op.create_index("ix_processed_datasets_dataset_upload_id", "processed_datasets", ["dataset_upload_id"], unique=False)

    if not _has_table(inspector, "dataset_validation_logs"):
        op.create_table(
            "dataset_validation_logs",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("dataset_upload_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("row_number", sa.Integer(), nullable=False),
            sa.Column("field_name", sa.String(length=100), nullable=False),
            sa.Column("validation_error", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["dataset_upload_id"], ["dataset_uploads.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_dataset_validation_logs_id", "dataset_validation_logs", ["id"], unique=False)
        op.create_index("ix_dataset_validation_logs_dataset_upload_id", "dataset_validation_logs", ["dataset_upload_id"], unique=False)

    if not _has_table(inspector, "ml_explanations"):
        op.create_table(
            "ml_explanations",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("prediction_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("summary", sa.Text(), nullable=False),
            sa.Column("risk_analysis", sa.Text(), nullable=False),
            sa.Column("recommendations", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["prediction_id"], ["ml_predictions.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_ml_explanations_id", "ml_explanations", ["id"], unique=False)
        op.create_index("ix_ml_explanations_prediction_id", "ml_explanations", ["prediction_id"], unique=True)

    if not _has_table(inspector, "ml_feature_importance"):
        op.create_table(
            "ml_feature_importance",
            sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("prediction_id", postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column("feature_name", sa.String(length=255), nullable=False),
            sa.Column("importance_score", sa.Float(), nullable=False),
            sa.Column("direction", sa.String(length=50), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
            sa.ForeignKeyConstraint(["prediction_id"], ["ml_predictions.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_ml_feature_importance_id", "ml_feature_importance", ["id"], unique=False)
        op.create_index("ix_ml_feature_importance_prediction_id", "ml_feature_importance", ["prediction_id"], unique=False)

    # ------------------------------------------------------------------
    # 9b. Reconcile drifted columns on restored module tables
    # ------------------------------------------------------------------
    inspector = sa.inspect(bind)
    drifted_columns: dict[str, list[sa.Column]] = {
        "ai_messages": [
            sa.Column("citations", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        ],
        "customer_icps": [
            sa.Column("monthly_budget", sa.String(length=255), nullable=True),
            sa.Column("technology_maturity", sa.String(length=50), nullable=True),
            sa.Column("digital_adoption_score", sa.Integer(), nullable=True),
            sa.Column("goals", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("objections", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("positioning", sa.Text(), nullable=True),
            sa.Column("executive_summary", sa.Text(), nullable=True),
            sa.Column("is_deleted", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        ],
        "customer_research": [
            sa.Column("status", sa.String(length=50), nullable=False, server_default="completed"),
            sa.Column("target_customer", sa.String(length=255), nullable=True),
        ],
        "differentiators": [
            sa.Column("title", sa.String(length=255), nullable=False, server_default=""),
            sa.Column("importance_score", sa.Numeric(3, 1), nullable=False, server_default="0.0"),
        ],
        "document_chunks": [
            sa.Column("chunk_text", sa.Text(), nullable=False, server_default=""),
            sa.Column("embedding_id", sa.String(length=255), nullable=True),
            sa.Column("metadata_payload", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        ],
        "journey_recommendations": [
            sa.Column("category", sa.String(length=100), nullable=False, server_default="general"),
            sa.Column("priority", sa.Integer(), nullable=False, server_default="1"),
        ],
        "jtbd_reports": [
            sa.Column("created_by", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("alternatives", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("opportunities", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("summary", sa.Text(), nullable=True),
            sa.Column("generated_at", sa.DateTime(timezone=True), nullable=True),
        ],
        "knowledge_documents": [
            sa.Column("document_type", sa.String(length=50), nullable=False, server_default="text"),
            sa.Column("storage_path", sa.String(length=500), nullable=False, server_default=""),
            sa.Column("error_message", sa.Text(), nullable=True),
        ],
        "positioning_reports": [
            sa.Column("generated_by", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("positioning_statement", sa.Text(), nullable=True),
            sa.Column("unique_value_proposition", sa.Text(), nullable=True),
            sa.Column("strategic_recommendations", sa.Text(), nullable=True),
        ],
        "research_jtbd": [
            sa.Column("job_type", sa.String(length=50), nullable=False, server_default="functional"),
            sa.Column("statement", sa.Text(), nullable=False, server_default=""),
            sa.Column("importance", sa.Integer(), nullable=False, server_default="3"),
        ],
        "swot_items": [
            sa.Column("confidence_score", sa.Numeric(3, 1), nullable=True),
            sa.Column("reasoning", sa.Text(), nullable=True),
        ],
        "user_journey_stages": [
            sa.Column("position", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("goals", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("pain_points", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("emotional_state", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
            sa.Column("friction_score", sa.Float(), nullable=True),
        ],
    }
    for tbl, cols in drifted_columns.items():
        existing = _cols(inspector, tbl)
        for col in cols:
            if col.name not in existing:
                op.add_column(tbl, col)

    # ------------------------------------------------------------------
    # 10. Tenant Isolation: Add organization_id, backfill & sync trigger
    # ------------------------------------------------------------------
    inspector = sa.inspect(bind)
    for tbl in TENANT_TABLES:
        cols = _cols(inspector, tbl)
        if "organization_id" not in cols:
            op.add_column(tbl, sa.Column("organization_id", postgresql.UUID(as_uuid=True), nullable=True))
            op.create_foreign_key(
                f"fk_{tbl}_organization_id",
                tbl,
                "organizations",
                ["organization_id"],
                ["id"],
                ondelete="CASCADE",
            )
            op.create_index(f"ix_{tbl}_organization_id", tbl, ["organization_id"], unique=False)
        if bind.dialect.name == "postgresql":
            op.execute(
                f"""
                UPDATE {tbl} t
                SET organization_id = p.organization_id
                FROM projects p
                WHERE t.project_id = p.id
                  AND t.organization_id IS NULL
                """
            )

    if bind.dialect.name == "postgresql":
        op.execute(
            """
            CREATE OR REPLACE FUNCTION sync_project_organization_id()
            RETURNS TRIGGER AS $$
            DECLARE
                proj_org_id UUID;
            BEGIN
                SELECT organization_id INTO proj_org_id
                FROM projects
                WHERE id = NEW.project_id;

                IF proj_org_id IS NULL THEN
                    RAISE EXCEPTION 'Invalid project_id % for tenant record', NEW.project_id;
                END IF;

                IF NEW.organization_id IS NULL THEN
                    NEW.organization_id := proj_org_id;
                ELSIF NEW.organization_id <> proj_org_id THEN
                    RAISE EXCEPTION 'organization_id (%) does not match project organization_id (%)',
                        NEW.organization_id, proj_org_id;
                END IF;

                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
            """
        )
        for tbl in TENANT_TABLES:
            op.execute(f"DROP TRIGGER IF EXISTS trg_sync_org_{tbl} ON {tbl}")
            op.execute(
                f"""
                CREATE TRIGGER trg_sync_org_{tbl}
                BEFORE INSERT OR UPDATE ON {tbl}
                FOR EACH ROW
                EXECUTE FUNCTION sync_project_organization_id();
                """
            )

    # ------------------------------------------------------------------
    # 11. Missing FK Indexes & AuditLog / Organization FK hardening
    # ------------------------------------------------------------------
    inspector = sa.inspect(bind)
    _ensure_index(inspector, "ix_organizations_owner_id", "organizations", ["owner_id"])
    _ensure_index(inspector, "ix_memberships_user_id", "memberships", ["user_id"])
    _ensure_index(inspector, "ix_memberships_organization_id", "memberships", ["organization_id"])
    _ensure_index(inspector, "ix_projects_created_by", "projects", ["created_by"])
    _ensure_index(inspector, "ix_projects_updated_by", "projects", ["updated_by"])

    if bind.dialect.name == "postgresql":
        op.execute("ALTER TABLE audit_logs DROP CONSTRAINT IF EXISTS audit_logs_organization_id_fkey")
        op.create_foreign_key(
            "audit_logs_organization_id_fkey",
            "audit_logs",
            "organizations",
            ["organization_id"],
            ["id"],
            ondelete="SET NULL",
        )
        op.execute("ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_owner_id_fkey")
        op.create_foreign_key(
            "organizations_owner_id_fkey",
            "organizations",
            "users",
            ["owner_id"],
            ["id"],
            ondelete="RESTRICT",
        )


def downgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        for tbl in TENANT_TABLES:
            op.execute(f"DROP TRIGGER IF EXISTS trg_sync_org_{tbl} ON {tbl}")
        op.execute("DROP FUNCTION IF EXISTS sync_project_organization_id()")

        op.execute("ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_owner_id_fkey")
        op.create_foreign_key(
            "organizations_owner_id_fkey",
            "organizations",
            "users",
            ["owner_id"],
            ["id"],
        )
        op.execute("ALTER TABLE audit_logs DROP CONSTRAINT IF EXISTS audit_logs_organization_id_fkey")
        op.create_foreign_key(
            "audit_logs_organization_id_fkey",
            "audit_logs",
            "organizations",
            ["organization_id"],
            ["id"],
            ondelete="CASCADE",
        )

    inspector = sa.inspect(bind)
    for idx, tbl in [
        ("ix_projects_updated_by", "projects"),
        ("ix_projects_created_by", "projects"),
        ("ix_memberships_organization_id", "memberships"),
        ("ix_memberships_user_id", "memberships"),
        ("ix_organizations_owner_id", "organizations"),
    ]:
        if idx in _indexes(inspector, tbl):
            op.drop_index(idx, table_name=tbl)

    for tbl in TENANT_TABLES:
        if tbl == "validation_versions":
            continue
        if f"ix_{tbl}_organization_id" in _indexes(inspector, tbl):
            op.drop_index(f"ix_{tbl}_organization_id", table_name=tbl)
        op.execute(f"ALTER TABLE {tbl} DROP CONSTRAINT IF EXISTS fk_{tbl}_organization_id")
        if "organization_id" in _cols(inspector, tbl):
            op.drop_column(tbl, "organization_id")

    # Drop refresh_token Phase 1 columns cleanly
    rt_cols = _cols(inspector, "refresh_tokens")
    if "replaced_by_id" in rt_cols:
        op.execute("ALTER TABLE refresh_tokens DROP CONSTRAINT IF EXISTS fk_refresh_tokens_replaced_by_id")
        op.drop_column("refresh_tokens", "replaced_by_id")
    if "family_id" in rt_cols:
        op.execute("DROP INDEX IF EXISTS ix_refresh_tokens_family_id")
        op.drop_column("refresh_tokens", "family_id")
    if "session_id" in rt_cols:
        op.execute("DROP INDEX IF EXISTS ix_refresh_tokens_session_id")
        op.execute("ALTER TABLE refresh_tokens DROP CONSTRAINT IF EXISTS fk_refresh_tokens_session_id")
        op.drop_column("refresh_tokens", "session_id")
