# Feature Implementation Matrix (All 24 Product Capabilities)

Status Legend:
- **Working**: Real DB + real business logic/AI/ML working end-to-end with proper auth/isolation.
- **Partial**: Core logic exists, but has missing auth/tenant isolation, double-prefix/transport bugs, schema drift, or mock fallbacks.
- **Mock / Stub**: Auto-seeds hardcoded data or returns static fixtures with no real AI/persistence flow.
- **Broken**: Runtime crash (`ImportError`, `AttributeError`, sync `Session` vs `AsyncSession`, or dropped tables).

---

## Summary Matrix

| # | Feature | Status | Primary Gaps |
|---|---|---|---|
| 1 | Idea validation | **Partial** | Missing org/project check; auto-seeds fake scores on `GET`; `validation_versions` table never migrated; LLM mock fallback. |
| 2 | Market intelligence | **Broken / Partial** | `market_gaps` crashes on model mismatch; `research_intelligence` has sync `Session` bug; UI hardcodes `gapScore={87}`. |
| 3 | Competitor research | **Mock / Broken** | `competitors.py` auto-seeds HubSpot/Zoho/Pipedrive mocks (`POST /generate` skips AI); `competitor_research.py` & `feature_matrix.py` crash at runtime; no tenant check. |
| 4 | Customer research | **Partial / Mock** | Auto-seeds 3 mock personas; `compare` is hardcoded; no tenant check; `customer_research` tables dropped in `e23fe707955d`. |
| 5 | ICP and personas | **Partial / Broken** | `generate_icp` raises `TypeError`; `research_persona` double-prefixed (`/api/v1/api/v1/...`); 2 competing schemas (`app/models/persona.py` vs `customer_research`). |
| 6 | JTBD and journey mapping | **Broken / Partial** | `jtbd` & `journey_mapping` have sync `Session` bugs, raw relative `fetch`, and tables dropped in `e23fe707955d`; UI falls back to mock JTBD. |
| 7 | Product positioning | **Partial** | Missing tenant check; mock fallback if no Gemini key; hardcoded `market_gaps` string; tables dropped in `e23fe707955d`. |
| 8 | Feature extraction | **Broken** | 2 competing modules (`feature_extraction` vs `module5_feature_extraction`), both have sync `Session` bugs, raw `fetch` 404s, and mock/missing repo bugs. |
| 9 | Prioritization | **Partial / Broken** | 3 systems (`prioritization`, `module5_prioritization`, `pm.py`); legacy has sync `Session` + dropped table; `module5` lacks tenant check + uses raw `fetch` + fallback mocks. |
| 10 | MVP scope | **Broken** | 3 systems (`mvp`, `mvp_scope`, `module5_mvp_scope`); sync `Session` bugs, raw `fetch` 404s, missing tenant checks, and dropped legacy tables. |
| 11 | PRD generation | **Broken** | 2 systems (`prd`, `module5_prd`); sync `Session` bugs, raw `fetch` 404s, missing tenant checks, and dropped legacy tables. |
| 12 | Architecture generation | **Mock / Broken** | 3 systems: `research_architect` (double-prefixed + 100% hardcoded mock), `module6_architecture` (`ImportError`, sync `Session`, tables dropped in `4dc9004bd5e7`), `ArchitectAgent`. |
| 13 | Database schemas | **Mock / Broken** | `/architecture/schema` uses `'default-project-id'` + mock `ArchitectService`; `module6_architecture` schema endpoints crash & tables dropped. |
| 14 | API specifications | **Mock / Broken** | `/architecture/api` uses `'default-project-id'` + mock `ArchitectService`; `module6_architecture` api-spec endpoints crash & tables dropped. |
| 15 | Roadmaps | **Mock** | `RoadmapService` is 100% hardcoded (`DEFAULT_ROADMAP_CONTENT`, fake versions); double-prefixed backend route; standalone UI hardcodes `'default-project-id'`. |
| 16 | Sprint planning | **Mock / Broken** | `research_roadmap` `/sprints` returns hardcoded mock sprints; `release_planning` `Sprint` has sync `Session` bug, raw `fetch` 404, & dropped table. |
| 17 | Release planning | **Broken / Mock** | `release_planning` has sync `Session` bug, raw `fetch` 404, & dropped tables; `research_roadmap` `/releases` returns hardcoded mocks. |
| 18 | Cost estimation | **Mock / Partial** | `CostService` auto-seeds & generates hardcoded `DEFAULT_COST_REPORT` (only `calculate_costs` runs math); double-prefixed route; UI `/costs/cloud` ignores fetched data. |
| 19 | ML predictions | **Partial** | Real XGBoost/RF + SHAP works, but `predictions.py` is double-prefixed + unisolated, `dataset_router`/`integration_router` crash on `current_organization_id`, and UI has mock fallbacks. |
| 20 | Executive reports | **Partial / Working** | Core CRUD, aggregation, versioning, exports, and shares work with `verify_project_access`; `report_executive_analyses` dropped in `e23fe707955d`; UI analytics/timeline mocked; ShareDialog sends `Bearer null`. |
| 21 | Workflow orchestration | **Mock (API) / Broken (Graph)** | `api/v1/workflows.py` is **unauthenticated** and 100% fake (`WorkflowTelemetryService`); LangGraph has broken state keys, `ml_node` `ImportError`, ephemeral `MemorySaver`, and no worker queue. |
| 22 | Authentication | **Broken / Partial** | Login/JWT issue works for pre-verified users only; `verify_email` is `pass`; missing `/verify-email`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`; `get_current_user` skips `is_active`. |
| 23 | Organizations | **Partial / Working** | Org CRUD, project RBAC, and invite/accept work; `GET /members` body is `pass`; `POST /invitations/{token}/reject` is `pass`; no UI invite-accept page; `AuthGuard` missing on `/organizations/*`. |
| 24 | Settings | **Partial** | Profile, password, notification prefs, export, account delete work on backend; `SettingsLayout` lacks `AuthGuard` & dark mode; avatar URL `/static` unmounted; delete redirects to `/login` (404). |

---

## Detailed 9-Point Inventory per Feature

### 1. Idea Validation
1. **Frontend route**: `/dashboard/projects/[id]/validation` (`apps/web/src/app/dashboard/projects/[id]/validation/page.tsx`)
2. **Frontend components**: `ValidationScoreCard`, `ValidationScoreGrid`, `ValidationConfidenceIndicator`, `ValidationProgressTracker`, `ValidationInsightPanel`, `ValidationHistoryTable`, `ValidationVersionTimeline`, `ValidationComparisonPanel`, `ValidationTrendChart`, `ValidationRegenerationDialog`, `ValidationFields`
3. **Backend endpoints**: `GET /api/v1/projects/{project_id}/validation`, `POST /analyze`, `GET /versions`, `GET /versions/{version_id}`, `POST /versions/{version_id}/restore`, `GET /compare`, `GET /trends` (`app/api/v1/idea_validation.py`)
4. **Services and agents**: `IdeaValidationService` (`app/services/idea_validation.py`), `ValidationAgent` + `ValidationLLMService` (`app/agents/validation/`), dead legacy `app/services/validation_agent.py` & `validation_report.py`
5. **Database models**: `IdeaValidation`, `ValidationVersion` (`app/models/idea_validation.py`)
6. **Existing tests**: `tests/api/v1/test_idea_validation.py`, `tests/api/v1/test_validation_api.py`, `tests/agents/validation/test_validation.py`, `tests/unit/test_validation_engine.py`
7. **Actual status**: **Partial** — Real endpoint & LLM integration exist, but `GET` auto-seeds fake scores (`85/82/88/60/84/32`), and `ValidationLLMService` falls back to static `ValidationResult` when `GEMINI_API_KEY` env var is missing.
8. **Missing functionality**: Tenant/org membership verification on endpoints; Alembic migration for `validation_versions` and `competition_score`/`demand_score`/`confidence_score`/`current_version_number`/`detailed_metrics` columns; removal of fake auto-seeding.
9. **Duplicate implementations**: `app/services/validation_agent.py` & `app/services/validation_report.py` vs `app/agents/validation/` & `app/services/idea_validation.py`.

### 2. Market Intelligence
1. **Frontend route**: `/dashboard/projects/[id]/competitors/market-gaps`, `/dashboard/projects/[id]/market-gaps`, `/dashboard/projects/[id]/research`
2. **Frontend components**: `MarketGapVisualization`, `MarketGapsSection`, `ResearchSummary`, `StrategicRecommendations`
3. **Backend endpoints**: `POST|GET /api/v1/projects/{project_id}/market-gaps*` (`api/v1/market_gaps.py`), `GET|POST /api/v1/research/{project_id}/dashboard*`, `summary`, `recommendations`, `export/{pdf,markdown,json}` (`modules/research_intelligence/router.py`)
4. **Services and agents**: `MarketGapService`, `MarketGapAgent`, `ResearchInsightService`, `ResearchInsightAgent`, `CompetitorResearchService`
5. **Database models**: `MarketGap` (`app/models/competitor.py`), `ResearchInsight` (`app/modules/research_intelligence/models.py`)
6. **Existing tests**: None dedicated to `market_gaps` or `research_intelligence`.
7. **Actual status**: **Broken / Mock** — `market_gaps` crashes on `CompetitorAnalysis.market_gaps` / `MarketGap.analysis_id` mismatches; `research_intelligence` fails on sync `Session` vs async `get_db`; UI hardcodes `gapScore={87}`.
8. **Missing functionality**: Working DB alignment, async repo fixes, tenant isolation, non-mocked market gap scoring.
9. **Duplicate implementations**: `market_gaps.py` (`MarketGapService`) vs `CompetitorResearchService.get_competitor_analysis` (`market_gaps` auto-seeding) vs `research_intelligence`.

### 3. Competitor Research
1. **Frontend route**: `/dashboard/competitors`, `/dashboard/projects/[id]/competitors`, `/competitors/[competitorId]`, `/competitors/compare`, `/competitors/feature-matrix`, `/competitors/pricing`
2. **Frontend components**: `CompetitorGrid`, `CompetitorCard`, `CompetitorComparisonWorkspace`, `InteractiveFeatureMatrix`, `PricingIntelligenceDashboard`, `SWOTGrid`, `components/dashboard/competitors/*`
3. **Backend endpoints**: `api/v1/competitors.py`, `api/v1/competitor_research.py`, `api/v1/feature_matrix.py`, `api/v1/research_competitor.py` (double prefix `/api/v1/api/v1/research/competitor/{project_id}`), `modules/pricing/router.py`, `modules/swot/router.py`, `modules/dashboard/router.py`
4. **Services and agents**: `CompetitorResearchService`, `CompetitorAnalysisService`, `CompetitorDiscoveryAgent`, `CompetitorResearchAgent`, `FeatureMatrixService`, `FeatureMatrixAgent`, `PricingService`, `SWOTAnalysisService`, `SWOTGeneratorAgent`, `app/agents/competitor/competitor_agent.py`
5. **Database models**: `Competitor`, `CompetitorAnalysis`, `CompetitorFeature`, `PricingAnalysis`, `FeatureMatrix`, `MarketGap` (`app/models/competitor.py`, `feature_matrix.py`), `CompetitorPricing`, `PricingSnapshot`, `SWOTAnalysis`, `SWOTItem`
6. **Existing tests**: `tests/unit/test_competitor_comparison.py`, `tests/unit/test_swot_agent.py`, `tests/integration/test_swot_service.py`, `tests/api/test_swot_router.py`, `apps/web/tests/components/swot/SWOTGrid.test.tsx` (unrunnable)
7. **Actual status**: **Mock / Broken** — `competitors.py` auto-seeds HubSpot/Zoho/Pipedrive mocks; `competitor_research.py` & `feature_matrix.py` crash at runtime; `/dashboard/competitors` UI crashes on `projects?.map` (`TypeError`); `swot` & `pricing` tables dropped in `e23fe707955d`.
8. **Missing functionality**: Tenant isolation, working AI discovery/extraction persistence, SWOT frontend route, restoring/migrating SWOT/pricing/matrix tables.
9. **Duplicate implementations**: 3 parallel systems (`competitor_research_service.py`, legacy `competitor.py`/`competitor_research.py`, and LangGraph `CompetitorAgent`).

### 4. Customer Research
1. **Frontend route**: `/dashboard/projects/[id]/research`, `/dashboard/projects/[id]/research/compare`
2. **Frontend components**: `PersonaGrid`, `PersonaCard`, `PersonaComparisonWorkspace`, `PersonaEditorDrawer`, `ResearchAnalyticsDashboard`, `ExportResearchModal`, `features/research_intelligence/components/ResearchSummary.tsx`
3. **Backend endpoints**: `/api/v1/projects/{project_id}/customer-research*`, `/api/v1/research/{project_id}/*`
4. **Services and agents**: `CustomerResearchService`, `PersonaGeneratorAgent`, `ResearchInsightService`, `ResearchInsightAgent`
5. **Database models**: `CustomerResearch`, `ResearchPersona` (`Persona`), `ResearchJTBD` (`JTBD`), `ResearchUserJourney` (`UserJourney`), `CustomerICP`, `ResearchInsight`
6. **Existing tests**: `tests/unit/test_customer_research_v2.py`
7. **Actual status**: **Partial / Mock** — Auto-seeds 3 mock personas; `compare` returns hardcoded radar/insights; `customer_research` table dropped in `e23fe707955d`.
8. **Missing functionality**: Org/project access checks, real comparison analytics, schema restoration.
9. **Duplicate implementations**: `modules/customer_research` vs `app/models/persona.py` (`research_persona.py`) vs `modules/research_intelligence`.

### 5. ICP and Personas
1. **Frontend route**: `/dashboard/projects/[id]/research`, `/dashboard/projects/[id]/research/icp`, `/dashboard/projects/[id]/research/compare`
2. **Frontend components**: `ICPScorecard`, `PersonaGrid`, `PersonaCard`, `PersonaEditorDrawer`, `PersonaComparisonWorkspace`
3. **Backend endpoints**: `POST|GET|PUT|DELETE /api/v1/projects/{project_id}/customer-research/personas*`, `/icp*`, `GET /api/v1/api/v1/research/persona/{project_id}`
4. **Services and agents**: `CustomerResearchService`, `PersonaGeneratorAgent`, `ICPAgent`, `PersonaResearchService`, `app/agents/persona/persona_agent.py`
5. **Database models**: `ResearchPersona`, `CustomerICP` (`modules/customer_research/models.py`) vs `Persona`, `ICP` (`app/models/persona.py`)
6. **Existing tests**: `tests/unit/test_customer_research_v2.py`
7. **Actual status**: **Partial / Broken** — `CustomerResearchService.generate_icp` calls `icp_agent.generate_icp(...)` with mismatched kwargs (`TypeError`); `PersonaGeneratorAgent` & `ICPAgent` mock if no Gemini key; `customer_icps` dropped in `e23fe707955d`.
8. **Missing functionality**: Signature fix for `ICPAgent`, tenant isolation, single canonical Persona/ICP schema.
9. **Duplicate implementations**: `modules/customer_research` vs `app/models/persona.py` + `PersonaResearchService` vs LangGraph `PersonaAgent`.

### 6. JTBD and Journey Mapping
1. **Frontend route**: `/dashboard/projects/[id]/research`, `/dashboard/projects/[id]/research/journey`
2. **Frontend components**: `JTBDPanel`, `JTBDTab`, `JTBDCard`, `JTBDLists`, `UnifiedJourneyMap`, `CustomerJourneyWorkspace`, `features/journey_mapping/components/{JourneyHeader,JourneyStageCard,JourneySummaryPanel,JourneyTimeline}`
3. **Backend endpoints**: `POST|GET|PUT|DELETE /api/v1/projects/{project_id}/jtbd*`, `POST|GET /api/v1/journey*`, `POST|DELETE /api/v1/projects/{project_id}/customer-research/{jtbd,journeys}`
4. **Services and agents**: `JTBDService`, `JTBDAgent`, `JourneyMappingService`, `JourneyMappingAgent`, `CustomerResearchService`
5. **Database models**: `JTBDReport` (`modules/jtbd/models.py`), `UserJourneyMap`/`UserJourneyStage`/`JourneyRecommendation` (`modules/journey_mapping/models.py`), `ResearchJTBD`/`ResearchUserJourney` (`customer_research/models.py`), `JTBD`/`UserJourney` (`app/models/persona.py`)
6. **Existing tests**: None dedicated.
7. **Actual status**: **Broken / Mock** — `jtbd` and `journey_mapping` use sync `Session` with async `get_db` and un-awaited repos; frontend uses raw `fetch('/api/v1/...')`; `research/page.tsx` falls back to 3 hardcoded mock JTBDs; `jtbd_reports`/`user_journey_maps` dropped in `e23fe707955d`.
8. **Missing functionality**: Async DB conversion, Axios client usage, tenant isolation, schema consolidation.
9. **Duplicate implementations**: 3 JTBD models (`JTBD`, `ResearchJTBD`, `JTBDReport`) and 3 Journey models (`UserJourney`, `ResearchUserJourney`, `UserJourneyMap`).

### 7. Product Positioning
1. **Frontend route**: `/dashboard/projects/[id]/positioning`
2. **Frontend components**: `CompetitivePositioningSection` (`components/dashboard/competitors/CompetitivePositioningSection.tsx`)
3. **Backend endpoints**: `POST /api/v1/projects/{project_id}/positioning/generate`, `GET /positioning`, `/advantages`, `/differentiators`, `/market-position`, `/moats` (`modules/positioning/router.py`)
4. **Services and agents**: `PositioningService`, `PositioningAgent` (`modules/positioning/`)
5. **Database models**: `PositioningReport`, `CompetitiveAdvantage`, `Differentiator`, `MarketPosition`, `CompetitiveMoat` (`modules/positioning/models.py`)
6. **Existing tests**: `tests/unit/test_positioning_agent.py`, `tests/integration/test_positioning_service.py`
7. **Actual status**: **Partial** — Async service/agent work with Gemini or mock fallback, but `market_gaps` input is hardcoded text, tenant isolation is absent, and all 5 tables were dropped in `e23fe707955d`.
8. **Missing functionality**: Tenant isolation, real DB query for `MarketGap`, table restoration in Alembic.
9. **Duplicate implementations**: Overlaps `CustomerICP.positioning_statement`, `ResearchInsight.positioning`, and `ProductStrategy.positioning_statement`.

### 8. Feature Extraction
1. **Frontend route**: `/dashboard/projects/[id]/module5-features` (and `/dashboard/projects/[id]/mvp`)
2. **Frontend components**: `features/module5-features/components/{FeatureTable,FeatureDrawer}`, `features/module5-visualization/components/{FeatureExplorer,FeatureDependencyGraph,FeatureDrawer}`
3. **Backend endpoints**: `/api/v1/projects/{project_id}/features*` (`modules/feature_extraction`), `/api/v1/projects/{project_id}/module5-features*` (`modules/module5_feature_extraction`), `/api/v1/projects/{project_id}/pm-agent/generate`
4. **Services and agents**: `FeatureExtractionService`+`Agent`, `Module5FeatureExtractionService`+`Agent`, `PMAgent`, `PMService`
5. **Database models**: `FeatureExtraction`/`ExtractedFeature`, `Module5ExtractedFeature`, `FeatureCandidate` (`app/models/pm.py`), `Feature` (`mvp_features`)
6. **Existing tests**: Covered partially via `tests/unit/test_module5_mvp_v2.py`
7. **Actual status**: **Broken** — Both `feature_extraction` and `module5_feature_extraction` mix sync `Session` with async `get_db`; frontend calls raw `fetch('/api/v1/...')`; `module5_feature_extraction` injects hardcoded mock context; legacy `feature_extraction` references undefined `validation_report_repository` and dropped tables.
8. **Missing functionality**: Async DB fixes, Axios client migration, reading real upstream validation/research DB records, tenant isolation.
9. **Duplicate implementations**: 4 separate feature models (`mvp_features`, `extracted_features`, `module5_extracted_features`, `feature_candidates`).

### 9. Prioritization
1. **Frontend route**: `/dashboard/projects/[id]/mvp/prioritization`, `/dashboard/projects/[id]/module5-prioritization`, `/dashboard/projects/[id]/module5-visualization`, `/dashboard/projects/[id]/mvp`
2. **Frontend components**: `features/prioritization/components/*`, `features/module5-prioritization/components/*`, `features/module5-visualization/components/{MoscowBoard,MoscowDragDropBoard,PriorityMatrix,RiceScoringView,IceScoringView}`
3. **Backend endpoints**: `/api/v1/prioritization/*`, `/api/v1/projects/{project_id}/module5-prioritization*`, `/api/v1/projects/{project_id}/module5-visualization`
4. **Services and agents**: `PrioritizationService`+`ScoringEngine`+`Agent`, `Module5PrioritizationService`+`Agent`, `Module5VisualizationService`, `PMAgent`
5. **Database models**: `FeaturePrioritization`, `Module5PriorityRun`+`Module5FeaturePriority`, `Module5MVPFeaturePriority` (`0030` vs `0032` collision), `FeaturePriority`+`RICEScore`+`ICEScore`+`MoSCoWScore` (`app/models/pm.py`)
6. **Existing tests**: `tests/unit/test_module5_mvp_v2.py`
7. **Actual status**: **Partial / Broken** — `module5_prioritization` & `module5_visualization` run async, but lack tenant checks, auto-seed 10 ProductForge features (`module5_visualization`), or catch errors silently (`completed_fallback`); legacy `prioritization` has sync `Session` bug and dropped tables; frontend `module5-prioritization` uses raw `fetch`.
8. **Missing functionality**: Tenant isolation, Axios migration, elimination of hardcoded feature auto-seeding, schema consolidation.
9. **Duplicate implementations**: 4 overlapping prioritization implementations (`prioritization`, `module5_mvp`, `module5_prioritization`, `app/models/pm.py`).

### 10. MVP Scope
1. **Frontend route**: `/dashboard/projects/[id]/mvp/scope`, `/dashboard/projects/[id]/module5-mvp`, `/dashboard/projects/[id]/module5-mvp-scope`, `/project/[id]/mvp`
2. **Frontend components**: `features/mvp/components/*`, `features/mvp-scope/components/*`, `features/module5-mvp/components/Module5MVPDashboard`, `features/module5-mvp-scope/components/ScopeDashboard`
3. **Backend endpoints**: `/mvp*`, `/groups*`, `/features*` (`modules/mvp`), `/projects/{id}/mvp-scope*`, `/projects/{id}/module5-mvp*`, `/projects/{id}/module5-mvp-scope*`, `/api/v1/api/v1/research/pm/{id}`
4. **Services and agents**: `MVPService`, `MVPScopeBuilderService`+`Agent`, `Module5MVPService`, `Module5MVPScopeService`+`Agent`, `PMService`, `PMAgent`
5. **Database models**: `MVPPlan`, `FeatureGroup`, `Feature` (`mvp_features`), `MVPScope`+`ScopeFeatureDecision`, `Module5MVPPlan`+`Module5FeatureCandidate`, `Module5MVPScope`+`Module5MVPScopeItem`
6. **Existing tests**: `tests/unit/test_module5_mvp_v2.py`
7. **Actual status**: **Broken** — Sync `Session` vs async `get_db` across `mvp`, `mvp_scope`, `module5_mvp`, `module5_mvp_scope`; frontend uses raw `fetch('/api/v1/...')`; `mvp_plans` columns dropped in `f89ed28d15db`; `module5_mvp` seeds hardcoded dummy features.
8. **Missing functionality**: Async DB conversion, Axios migration, tenant isolation, single canonical MVP model.
9. **Duplicate implementations**: 4 parallel MVP/Scope pipelines (`mvp`+`mvp_scope`, `module5_mvp`+`module5_mvp_scope`, `app/models/pm.py`+`research_pm`, `PMAgent`).

### 11. PRD Generation
1. **Frontend route**: `/dashboard/projects/[id]/prd`, `/dashboard/projects/[id]/module5-prd`
2. **Frontend components**: `features/prd/components/{PRDToolbar,PRDViewer}`, `features/module5-prd/components/{PRDList,PRDViewer}`
3. **Backend endpoints**: `/projects/{id}/prd*`, `/prd/{id}*` (`modules/prd`), `/projects/{id}/module5-prds*`, `/module5-prds/{prd_id}*` (`modules/module5_prd`)
4. **Services and agents**: `PRDService`+`PRDAgent`, `Module5PRDService`+`module5_prd_agent`, `PMAgent`
5. **Database models**: `PRDDocument`, `PRDSection`, `PRDExport` (dropped in `f89ed28d15db`), `Module5FeaturePRD`, `Module5PRDUserStory`, `Module5PRDAcceptanceCriteria`, `Module5PRDVersion`
6. **Existing tests**: None dedicated.
7. **Actual status**: **Broken** — Both `prd` and `module5_prd` use sync `Session` against async `get_db`; frontend uses raw `fetch('/api/v1/...')`; `/prd/{id}` and `/module5-prds/{prd_id}` skip project/org verification.
8. **Missing functionality**: Async DB conversion, Axios migration, tenant isolation, reconciliation of whole-product PRD vs per-feature PRD.
9. **Duplicate implementations**: `modules/prd` vs `modules/module5_prd` vs `PMAgent` PRD output.

### 12. Architecture Generation
1. **Frontend route**: `/architecture`, `/architecture/*`, `/project/[id]/architecture`, `/dashboard/projects/[id]/architecture`, `/dashboard/projects/[id]/architecture/[architectureId]`, `/dashboard/projects/[id]/architecture/[architectureId]/report`
2. **Frontend components**: `components/architecture/*` (`ArchitectureOverviewDashboard`, `mermaid-renderer`, `ArchitectureComparison`, `ArchitectureExportCenter`, `ArchitectureInsightsPanel`), `features/module6-architecture/components/{ArchitectureTable,ArchitectureFormModal,ArchitectureStats,system-arch/*,tech-stack/*,review/*,report/*}`
3. **Backend endpoints**: `api/v1/research_architect.py` (double prefix `/api/v1/api/v1/{research/architect,architectures}`), `modules/module6_architecture/router.py` (`/projects/{id}/module6-architectures*`)
4. **Services and agents**: `ArchitectService` (`app/services/architect_service.py` — hardcoded mock), `ArchitectureService` (`module6_architecture/services.py`), `agent.py`, `system_agent.py`, `review_engine/*`, `app/agents/architect/architect_agent.py`
5. **Database models**: `ArchitectureResult` (`app/models/roadmap_architect.py`), 11 `Module6Architecture*` tables (`modules/module6_architecture/models.py`)
6. **Existing tests**: `tests/unit/test_architecture_engine_v2.py` (tests mock `ArchitectService`)
7. **Actual status**: **Mock / Broken** — `research_architect` returns 100% hardcoded ProductForge mock at double-prefixed URL (frontend calls wrong `/research/architecture/${id}`); `module6_architecture` has fatal `ImportError` (`mvp_generator`), sync `Session` bugs, and all 11 tables dropped in `4dc9004bd5e7`.
8. **Missing functionality**: Real AI persistence, migration restoration or consolidation onto `ArchitectureResult`/canonical tables, fixing `mvp_generator` import & async sessions, tenant isolation.
9. **Duplicate implementations**: 3 systems (`research_architect`/`ArchitectService`, `module6_architecture`, LangGraph `ArchitectAgent`).

### 13. Database Schemas
1. **Frontend route**: `/architecture/schema`, `/dashboard/projects/[id]/architecture` (tabs), `/dashboard/projects/[id]/architecture/[architectureId]`
2. **Frontend components**: `components/architecture/schema-explorer/SchemaExplorer.tsx`, `features/module6-architecture/components/database-schema/{DatabaseSchemaCard,SchemaEditor,SchemaOverview,SchemaSqlViewer}` & `er-diagram/{ERDiagramCard,ERDiagramViewer}`
3. **Backend endpoints**: `/api/v1/api/v1/architectures/{id}/sql`, `GET/POST/PUT /projects/{id}/module6-architectures/{arch_id}/schema*`, `/er-diagram*`
4. **Services and agents**: `ArchitectService` (mock), `ArchitectureService` + `schema_agent.py` + `sql_generator.py` + `mermaid_generator.py` (`module6_architecture`)
5. **Database models**: `ArchitectureResult.database_schema` (JSONB), `Module6ArchitectureSchema`, `Module6ArchitectureERDiagram` (dropped in `4dc9004bd5e7`)
6. **Existing tests**: `tests/unit/test_architecture_engine_v2.py` (tests mock SQL output)
7. **Actual status**: **Mock / Broken** — `/architecture/schema` hardcodes `'default-project-id'` and hits broken/mock `ArchitectService`; `module6_architecture` schema endpoints crash & lack tables.
8. **Missing functionality**: Real schema generation persistence, tenant isolation, working UI-to-backend route wiring.
9. **Duplicate implementations**: `ArchitectService` vs `module6_architecture` schema/ER modules vs `ArchitectAgent`.

### 14. API Specifications
1. **Frontend route**: `/architecture/api`, `/dashboard/projects/[id]/architecture`, `/dashboard/projects/[id]/architecture/[architectureId]`
2. **Frontend components**: `components/architecture/api-explorer/ApiExplorer.tsx`, `features/module6-architecture/components/api-spec/{ApiSpecificationCard,ApiEndpointExplorer,ApiCodeViewer}`
3. **Backend endpoints**: `/api/v1/api/v1/architectures/{id}/openapi`, `GET/POST /projects/{id}/module6-architectures/{arch_id}/api-spec*`
4. **Services and agents**: `ArchitectService` (mock), `ArchitectureService` + `api_agent.py` (`module6_architecture`)
5. **Database models**: `ArchitectureResult.api_specification` (JSONB), `Module6ArchitectureApiSpec` (dropped in `4dc9004bd5e7`)
6. **Existing tests**: `tests/unit/test_architecture_engine_v2.py` (mock)
7. **Actual status**: **Mock / Broken** — Same as Database Schemas.
8. **Missing functionality**: Real OpenAPI contract generation & persistence, tenant isolation, working UI wiring.
9. **Duplicate implementations**: `ArchitectService` vs `module6_architecture` `api_agent` vs `ArchitectAgent`.

### 15. Roadmaps
1. **Frontend route**: `/roadmap`, `/roadmap/{milestones,releases,sprints,versions}`, `/roadmap/[id]`, `/project/[id]/roadmap`, `/dashboard/projects/[id]/roadmap`
2. **Frontend components**: `features/roadmap/components/*` (11 components: `RoadmapExecutiveOverview`, `RoadmapTimelineView`, `RoadmapGanttView`, `RoadmapDependencyGraph`, `QuarterlyPlanningWorkspace`, `RoadmapAnalyticsDashboard`, `RoadmapVersionHistory`, `RoadmapExportCenter`, etc.)
3. **Backend endpoints**: `api/v1/research_roadmap.py` (double prefix `/api/v1/api/v1/{research/roadmap,roadmaps}`)
4. **Services and agents**: `RoadmapService` (`app/services/roadmap_service.py` — 100% hardcoded mock), `RoadmapAgent` (`app/agents/roadmap/roadmap_agent.py`)
5. **Database models**: `RoadmapResult` (`app/models/roadmap_architect.py`)
6. **Existing tests**: `tests/unit/test_roadmap_engine_v2.py` (tests mock `RoadmapService`)
7. **Actual status**: **Mock** — `RoadmapService` never calls `RoadmapAgent`; auto-seeds `DEFAULT_ROADMAP_CONTENT`, returns 3 fake versions, `restore_version` ignores `version_id`; backend is double-prefixed so frontend Axios calls 404; standalone `/roadmap/*` hardcodes `'default-project-id'`.
8. **Missing functionality**: Real AI roadmap generation, real `roadmap_versions` persistence, tenant isolation, prefix fix.
9. **Duplicate implementations**: `RoadmapService` (mock) vs LangGraph `RoadmapAgent` vs `modules/release_planning`.

### 16. Sprint Planning
1. **Frontend route**: `/roadmap/sprints`, `/dashboard/projects/[id]/roadmap`, `/dashboard/projects/[id]/releases`
2. **Frontend components**: `features/roadmap/components/SprintPlanningBoard.tsx`, `features/release-planning/components/*`
3. **Backend endpoints**: `GET /api/v1/api/v1/roadmaps/{project_id}/sprints`, `POST|GET /api/v1/projects/{project_id}/release-plans*`
4. **Services and agents**: `RoadmapService.get_sprints` (mock), `ReleasePlanningService`+`Agent`, `RoadmapAgent`
5. **Database models**: `RoadmapResult` (JSONB), `Sprint` (`modules/release_planning/models.py` — dropped in `f89ed28d15db`)
6. **Existing tests**: `tests/unit/test_roadmap_engine_v2.py` (asserts mock sprints)
7. **Actual status**: **Mock / Broken** — `RoadmapService` serves hardcoded mock sprints; `release_planning` has sync `Session` bug + raw `fetch` + dropped tables.
8. **Missing functionality**: Real sprint persistence & planning APIs, tenant isolation, async DB fixes.
9. **Duplicate implementations**: `RoadmapService` sprints vs `modules/release_planning` `Sprint` vs `RoadmapAgent`.

### 17. Release Planning
1. **Frontend route**: `/roadmap/releases`, `/dashboard/projects/[id]/releases`, `/dashboard/projects/[id]/roadmap`
2. **Frontend components**: `features/roadmap/components/ReleasePlanningCenter.tsx`, `features/release-planning/components/{DashboardMetrics,ReleaseTimeline}`
3. **Backend endpoints**: `GET /api/v1/api/v1/roadmaps/{project_id}/releases`, `POST|GET /api/v1/projects/{project_id}/release-plans*`
4. **Services and agents**: `RoadmapService.get_releases` (mock), `ReleasePlanningService`+`Agent`
5. **Database models**: `RoadmapResult` (JSONB), `ReleasePlan`, `Release`, `ReleaseFeature`, `Milestone` (`modules/release_planning/models.py` — all dropped in `f89ed28d15db`)
6. **Existing tests**: `tests/unit/test_roadmap_engine_v2.py` (asserts mock releases)
7. **Actual status**: **Broken / Mock** — Same split between hardcoded `RoadmapService` and broken `release_planning` module.
8. **Missing functionality**: Consolidated async release planning service, tenant isolation, table restoration or JSONB/relational canonical model.
9. **Duplicate implementations**: `RoadmapService` releases/milestones vs `modules/release_planning`.

### 18. Cost Estimation
1. **Frontend route**: `/costs`, `/costs/{breakdown,cloud,scenarios,team,versions}`, `/costs/[id]`, `/project/[id]/costs`, `/dashboard/projects/[id]/costs`
2. **Frontend components**: `components/costs/*` (`CostOverviewDashboard`, `CostBreakdownCards`, `CostDriversAnalysis`, `CostTimelineForecast`, `CostTrendForecasting`, `ScenarioComparisonEngine`, `TeamSizePlanning`, `CostRecommendationsPanel`, `CostExportCenter`)
3. **Backend endpoints**: `api/v1/costs.py` (double prefix `/api/v1/api/v1/{costs,cost-estimates}`)
4. **Services and agents**: `CostService` (`app/services/cost_service.py`), `CostAgent` (`app/agents/cost_agent/agent.py`)
5. **Database models**: `CostEstimation` (`app/models/cost_estimations.py`)
6. **Existing tests**: `tests/unit/test_cost_engine_v2.py` (tests mock `CostService`)
7. **Actual status**: **Mock / Partial** — `calculate_costs` runs real deterministic math, but `get_cost_estimation` & `generate_cost_estimation` auto-seed/copy hardcoded `DEFAULT_COST_REPORT`, `compare_scenarios` returns static deltas, `restore_version` ignores `version_id`, backend has double prefix, `/costs/cloud` ignores fetched data, and `/costs/versions` buttons don't call APIs.
8. **Missing functionality**: Wiring `CostAgent` AI estimation, real scenario/version persistence, tenant isolation, prefix fix, connecting `CostNormalizer` in Reports (currently hardcoded `"unavailable"`).
9. **Duplicate implementations**: `CostService` (mock) vs `CostAgent` (LangGraph) vs `module5_visualization` hardcoded cost heuristics (`$6500`/`$4500`).

### 19. ML Predictions
1. **Frontend route**: `/dashboard/predictions`, `/project/[id]/prediction`, `/project/[id]/predictions`
2. **Frontend components**: `components/dashboard/{PredictionForm,PredictionHistoryTable,PredictionResultCard,PredictionSummary}`, `components/predictions/{PredictionCard,PredictionExplanationUI}`
3. **Backend endpoints**: `api/v1/predictions.py` (double prefix `/api/v1/api/v1/predictions/{generate,{project_id},train}`), `app/ml/router.py` (`/api/v1/ml/{datasets,predict,explanations/explanations,integrate,health,train,models}*`)
4. **Services and agents**: `StartupPredictionService`, `MLAgent`, `PredictionService`, `TrainingService`, `ExplainabilityService`, `DatasetService`, `IntegrationService`, `Predictor`, `ModelLoader`, `ShapEngine`, `RiskEngine`
5. **Database models**: `StartupPrediction` (`app/models/predictions.py`), `MLModel`, `MLPrediction`, `MLPredictionFeature`, `MLPredictionHistory`, `DatasetUpload`, `ProcessedDataset`, `DatasetValidationLog`, `MLExplanation`, `MLFeatureImportance` (`app/ml/models/__init__.py`)
6. **Existing tests**: `tests/unit/test_ml_engine_v2.py` (comprehensive unit tests using mocks/seed data), plus uncollected root `apps/api/test_*_engine.py` scripts.
7. **Actual status**: **Partial** — Core XGBoost/RF + SHAP + seed training genuinely works, but `predictions.py` has double prefix & no tenant check; `dataset_router`/`integration_router` crash on `current_user.current_organization_id` / `organization_id`; `ml` tables (`ml_models`, `ml_predictions`, `dataset_*`) were dropped in `e23fe707955d`; `ml_explanations` was never migrated; frontend prediction pages hardcode `localhost:8000` without auth and fall back to random/mock objects on error.
8. **Missing functionality**: Tenant isolation on models/datasets/predictions/training, Alembic migrations for ML tables, `PredictionNormalizer` field fix (`prediction_score` vs `success_probability`), auth headers in frontend.
9. **Duplicate implementations**: `v1/predictions.py` (`StartupPredictionService` -> `startup_predictions`) vs `ml/routers/prediction_router.py` (`PredictionService` -> `ml_predictions`); `ml/training.py` vs `ml/training/model_trainer.py`.

### 20. Executive Reports
1. **Frontend route**: `/dashboard/projects/[id]/reports`, `/dashboard/projects/[id]/reports/[reportId]`, `/share/[token]`
2. **Frontend components**: `components/reports/*` (22 components + 9 section renderers), `features/module5-reporting/components/*`
3. **Backend endpoints**: `modules/reports/{router,versions_router,public_router}.py` (`/api/v1/projects/{id}/reports*`, `/api/v1/share/{token}`), `modules/module5_reporting/router.py` (`/projects/{id}/module5-reports*`)
4. **Services and agents**: `ReportService`, `ReportAggregationService`, `ExecutiveAnalysisService`, `ExportService`, `ReportVersionService`, `ExecutiveAnalysisAgent`, `Module5ReportingService` (broken)
5. **Database models**: `Report`, `ReportVersion`, `ReportShare` (`app/models/report.py`), `ReportExecutiveAnalysis` (`app/models/report_executive_analysis.py` — dropped in `e23fe707955d`), `Module5Report`, `Module5ReportExport`
6. **Existing tests**: `tests/api/test_reports.py`, `tests/api/test_report_aggregation.py`, `tests/api/test_executive_analysis.py`, `tests/unit/test_reports_engine_v2.py`
7. **Actual status**: **Working / Partial** — Core reports CRUD, aggregation, versioning, exports, and sharing work with real `verify_project_access` RBAC; however, `report_executive_analyses` table was dropped in `e23fe707955d`, `CostNormalizer` hardcodes unavailable, `PredictionNormalizer` reads wrong attribute, `public_router` ignores `expires_at`, `ReportHeader`/`ShareDialog` send `Bearer null` to hardcoded `localhost:8000`, `/share/[token]` uses relative `fetch`, and `ReportAnalyticsDashboard` is 100% mock.
8. **Missing functionality**: Restore `report_executive_analyses` table, fix share expiration & frontend auth headers, connect real report analytics, fix normalizers.
9. **Duplicate implementations**: `modules/reports` (canonical) vs `modules/module5_reporting` (broken) vs `app/agents/nodes/report_node.py` (in-memory LangGraph synthesizer).

### 21. Workflow Orchestration
1. **Frontend route**: `/workflows`, `/dashboard/projects/[id]/workflow`, `/organizations/[orgId]/projects/[projectId]/workflow`
2. **Frontend components**: `components/workflows/{WorkflowGraph,WorkflowNode,WorkflowProgressHeader,WorkflowTimeline,AgentDrawer,AgentLogsPanel,WorkflowHistoryTable,WorkflowMetricsDashboard}`, `components/dashboard/WorkflowPipelineTracker`
3. **Backend endpoints**: `api/v1/workflows.py` (`/api/v1/workflows/projects/{project_id}{,/run,/resume,/logs,/history}`)
4. **Services and agents**: `WorkflowTelemetryService` (100% hardcoded mock), `WorkflowOrchestratorService` (unused by router), `GraphService` (unused), `GraphBuilder` & 14 nodes (`app/agents/`)
5. **Database models**: **None** (no `workflow_runs`, `workflow_checkpoints`, or `agent_logs` tables; `MemorySaver` and `StateManager`/`InMemoryStateRepository` are in-memory only).
6. **Existing tests**: `tests/test_agents/test_foundation.py`, `tests/test_agents/state/test_state_manager.py`, `test_state_validator.py`, `tests/unit/test_workflow_telemetry_v2.py` (asserts hardcoded telemetry)
7. **Actual status**: **Mock (API/UI) / Broken (LangGraph)** — Exposed `/workflows` API is unauthenticated and returns fake static 9-node telemetry; LangGraph engine has broken state field mapping (`validation` vs `validation_data`), `ml_node` `ImportError`, ephemeral per-request `MemorySaver`, and no background worker queue (`app/workers/` empty).
8. **Missing functionality**: Authentication & tenant isolation on `workflows.py`, PostgreSQL LangGraph checkpointer + durable `workflow_runs` table, background worker execution, SSE/WebSocket/polling progress, fixing state keys & `ml_node` import.
9. **Duplicate implementations**: `WorkflowTelemetryService` (mock) vs `WorkflowOrchestratorService` vs `GraphService` vs `StateManager`.

### 22. Authentication
1. **Frontend route**: `/auth/login` (missing: `/auth/register`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password`; `/settings/account` redirects to nonexistent `/login`)
2. **Frontend components**: `AuthGuard`, `stores/auth.ts`, `hooks/useAuth.ts`, `lib/api.ts` (401 refresh interceptor)
3. **Backend endpoints**: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
4. **Services and agents**: `AuthService`, `TokenService`, `PasswordService`, `EmailVerificationService` (mock logger)
5. **Database models**: `User`, `Session`, `RefreshToken`, `VerificationToken`, `PasswordReset`
6. **Existing tests**: None dedicated to auth endpoints/services (only `conftest.py` overrides).
7. **Actual status**: **Broken / Partial** — Newly registered users cannot log in because `is_verified=False`, `VerificationToken.expires_at=now()`, `AuthService.verify_email` is `pass`, and `/verify-email`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password` endpoints don't exist; `get_current_user` doesn't check `is_active`; no Logout UI button exists.
8. **Missing functionality**: Email verification endpoint & real email delivery, refresh token rotation & logout endpoints, password reset flow, active/deleted user guard, frontend auth pages & logout UI.
9. **Duplicate implementations**: `app/dependencies/auth.py` + `app/api/dependencies.py` + `app/core/security.py` wrappers; `write_models.py` at repo root overwrites auth models.

### 23. Organizations
1. **Frontend route**: `/organizations`, `/organizations/create`, `/organizations/[orgId]/settings`, `/organizations/[orgId]/projects/[projectId]/workflow` (and broken `/settings/organization` link in Sidebar/CommandMenu)
2. **Frontend components**: `WorkspaceSwitcher`, `stores/workspace.ts`, `hooks/useWorkspace.ts`
3. **Backend endpoints**: `POST|GET /api/v1/organizations`, `GET|PATCH|DELETE /api/v1/organizations/{organization_id}`, `GET|DELETE /api/v1/organizations/{organization_id}/members`, `POST /leave`, `POST /invite`, `POST /invitations/{token}/{accept,reject}`
4. **Services and agents**: `OrganizationService`, `MembershipService`, `InvitationService`
5. **Database models**: `Organization`, `Membership`, `OrganizationInvitation`
6. **Existing tests**: `tests/unit/test_repositories.py` (basic `Organization` creation only)
7. **Actual status**: **Partial / Working** — Org CRUD & invite/accept work in DB with RBAC; however `GET /members` body is `pass` (crashes), `POST /invitations/{token}/reject` is `pass`, `/organizations/*` pages lack `AuthGuard`, member "Remove" button has no handler, no invite-accept page exists, and `WorkspaceSwitcher` fails to auto-select default org on first login.
8. **Missing functionality**: Working `list_members` & `reject` endpoints, invite acceptance UI, `AuthGuard` on org pages, auto-selection of initial workspace, `X-Organization-ID` header propagation.
9. **Duplicate implementations**: None on backend; frontend has `/organizations/[orgId]/projects/[projectId]/workflow` duplicating `/dashboard/projects/[id]/workflow` and dead `/settings/organization` links.

### 24. Settings
1. **Frontend route**: `/settings`, `/settings/profile`, `/settings/account`, `/settings/security`, `/settings/notifications`
2. **Frontend components**: `apps/web/src/app/settings/layout.tsx` and subpages; `ThemeSwitcher`
3. **Backend endpoints**: `GET|PUT /api/v1/users/me`, `POST /avatar`, `PUT /change-password`, `PUT /notifications`, `GET /export`, `DELETE /account` (`api/v1/users.py`)
4. **Services and agents**: `UserSettingsService` (`app/services/user_settings.py`)
5. **Database models**: `User` (`app/models/user.py` — `preferences`, `avatar_url`, `display_name`, etc.), `AuditLog`
6. **Existing tests**: None.
7. **Actual status**: **Partial** — Backend profile, password, notifications JSONB, export, and soft-delete work; however `SettingsLayout` has no `AuthGuard`, no dark mode, and no mobile nav handler; `upload_avatar` lacks path/size validation and `/static` isn't mounted in `main.py`; account deletion redirects to nonexistent `/login`; notification preferences aren't connected to any delivery system.
8. **Missing functionality**: `AuthGuard` + dark mode + mobile nav on `SettingsLayout`, static/object-storage avatar serving, `Settings -> Organizations` link alignment, `/auth/login` redirect fix.
9. **Duplicate implementations**: None major.
