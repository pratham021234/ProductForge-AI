from app.db.base_class import Base
import app.models  # noqa: F401 - register all core and phase-10 models

from app.modules.customer_research.models import (
    CustomerResearch,
    Persona,
    JTBD,
    UserJourney,
    CustomerICP,
)

from app.modules.feature_extraction.models import (
    FeatureExtraction,
    ExtractedFeature,
)

from app.modules.journey_mapping.models import (
    UserJourneyMap,
    UserJourneyStage,
    JourneyRecommendation,
)

from app.modules.jtbd.models import (
    JTBDReport,
)

from app.modules.knowledge_base.models import (
    KnowledgeDocument,
    DocumentChunk,
    AIConversation,
    AIMessage,
)

from app.modules.module5_feature_extraction.models import (
    Module5ExtractedFeature,
)

from app.modules.module5_mvp.models import (
    Module5MVPPlan,
    Module5FeatureCandidate,
    Module5FeaturePriority,
)

from app.modules.module5_mvp_scope.models import (
    Module5MVPScope,
    Module5MVPScopeItem,
)

from app.modules.module5_prd.models import (
    Module5FeaturePRD,
    Module5PRDUserStory,
    Module5PRDAcceptanceCriteria,
    Module5PRDVersion,
)

from app.modules.module5_prioritization.models import (
    Module5PriorityRun,
    Module5FeaturePriority,
)

from app.modules.module5_reporting.models import (
    Module5Report,
    Module5ReportExport,
)

from app.modules.module6_architecture.models import (
    Module6Architecture,
    Module6ArchitectureStack,
    Module6ArchitectureSchema,
    Module6ArchitectureERDiagram,
    Module6ArchitectureApiSpec,
    Module6ArchitectureSystemSpec,
    Module6ArchitectureInfrastructure,
    Module6ArchitectureReview,
    Module6ArchitectureReport,
    Module6ArchitectureReviewFinding,
    Module6ArchitectureReviewRecommendation,
)

from app.modules.mvp.models import (
    MVPPlan,
    FeatureGroup,
    Feature,
)

from app.modules.mvp_scope.models import (
    MVPScope,
    ScopeFeatureDecision,
)

from app.modules.positioning.models import (
    PositioningReport,
    CompetitiveAdvantage,
    Differentiator,
    MarketPosition,
    CompetitiveMoat,
)

from app.modules.prd.models import (
    PRDDocument,
    PRDSection,
    PRDExport,
)

from app.modules.pricing.models import (
    CompetitorPricing,
    PricingAnalysis,
    PricingSnapshot,
)

from app.modules.prioritization.models import (
    FeaturePrioritization,
)

from app.modules.release_planning.models import (
    ReleasePlan,
    Release,
    ReleaseFeature,
    Milestone,
    Sprint,
)

from app.modules.research_intelligence.models import (
    ResearchInsight,
)

from app.modules.swot.models import (
    SWOTAnalysis,
    SWOTItem,
)

from app.ml.models import (
    MLModel,
    MLPrediction,
    MLPredictionFeature,
    MLPredictionHistory,
    DatasetUpload,
    ProcessedDataset,
    DatasetValidationLog,
    MLExplanation,
    MLFeatureImportance,
)

