import uuid
from typing import List, Optional
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, delete, func

from app.modules.module6_architecture.models import Module6Architecture, Module6ArchitectureStack, Module6ArchitectureSchema, Module6ArchitectureERDiagram, Module6ArchitectureApiSpec, Module6ArchitectureSystemSpec, Module6ArchitectureInfrastructure, Module6ArchitectureReview, Module6ArchitectureReviewFinding, Module6ArchitectureReviewRecommendation, Module6ArchitectureReport
from app.modules.module6_architecture.schemas import ArchitectureCreate, ArchitectureUpdate, ArchitectureStackInput, ArchitectureSchemaInput

class ArchitectureRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> List[Module6Architecture]:
        stmt = select(Module6Architecture).where(Module6Architecture.project_id == project_id).order_by(Module6Architecture.created_at.desc())
        return list(db.execute(stmt).scalars().all())

    def get_by_id(self, db: Session, architecture_id: uuid.UUID) -> Optional[Module6Architecture]:
        stmt = select(Module6Architecture).where(Module6Architecture.id == architecture_id)
        return db.execute(stmt).scalars().first()

    def get_by_project_and_version(self, db: Session, project_id: uuid.UUID, version: str) -> Optional[Module6Architecture]:
        stmt = select(Module6Architecture).where(
            Module6Architecture.project_id == project_id,
            Module6Architecture.version == version
        )
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID, user_id: uuid.UUID, data: ArchitectureCreate) -> Module6Architecture:
        arch = Module6Architecture(
            project_id=project_id,
            created_by=user_id,
            title=data.title,
            version=data.version,
            description=data.description
        )
        db.add(arch)
        db.commit()
        db.refresh(arch)
        return arch

    def update(self, db: Session, arch: Module6Architecture, data: ArchitectureUpdate) -> Module6Architecture:
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(arch, key, value)
        db.add(arch)
        db.commit()
        db.refresh(arch)
        return arch

    def delete(self, db: Session, architecture_id: uuid.UUID) -> None:
        stmt = delete(Module6Architecture).where(Module6Architecture.id == architecture_id)
        db.execute(stmt)
        db.commit()

    # Stack Operations
    def get_stack(self, db: Session, architecture_id: uuid.UUID) -> Optional[Module6ArchitectureStack]:
        stmt = select(Module6ArchitectureStack).where(Module6ArchitectureStack.architecture_id == architecture_id)
        return db.execute(stmt).scalars().first()

    def upsert_stack(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, data: ArchitectureStackInput, recommendation: dict, confidence: float) -> Module6ArchitectureStack:
        stack = self.get_stack(db, architecture_id)
        if not stack:
            stack = Module6ArchitectureStack(
                architecture_id=architecture_id,
                project_id=project_id
            )
            db.add(stack)
        
        stack.industry = data.industry
        stack.project_type = data.project_type
        stack.expected_users = data.expected_users
        stack.budget = data.budget
        stack.team_size = data.team_size
        stack.product_description = data.product_description
        stack.ai_requirements = data.ai_requirements
        stack.scale_requirements = data.scale_requirements
        stack.compliance_requirements = data.compliance_requirements
        stack.recommendation = recommendation
        stack.confidence_score = confidence

        db.commit()
        db.refresh(stack)
        return stack

    # Schema Operations
    def get_db_schema(self, db: Session, architecture_id: uuid.UUID) -> Optional[Module6ArchitectureSchema]:
        stmt = select(Module6ArchitectureSchema).where(Module6ArchitectureSchema.architecture_id == architecture_id)
        return db.execute(stmt).scalars().first()

    def upsert_db_schema(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, data: ArchitectureSchemaInput, schema_json: dict, sql_ddl: str) -> Module6ArchitectureSchema:
        db_schema = self.get_db_schema(db, architecture_id)
        if not db_schema:
            db_schema = Module6ArchitectureSchema(
                architecture_id=architecture_id,
                project_id=project_id
            )
            db.add(db_schema)
        
        db_schema.additional_requirements = data.additional_requirements
        db_schema.schema_json = schema_json
        db_schema.sql_ddl = sql_ddl

        db.commit()
        db.refresh(db_schema)
        return db_schema

    def update_db_schema_json(self, db: Session, db_schema: Module6ArchitectureSchema, schema_json: dict, sql_ddl: str) -> Module6ArchitectureSchema:
        db_schema.schema_json = schema_json
        db_schema.sql_ddl = sql_ddl
        db.commit()
        db.refresh(db_schema)
        return db_schema

    # ER Diagram Operations
    def get_er_diagram(self, db: Session, architecture_id: uuid.UUID) -> Optional[Module6ArchitectureERDiagram]:
        stmt = select(Module6ArchitectureERDiagram).where(Module6ArchitectureERDiagram.architecture_id == architecture_id)
        return db.execute(stmt).scalars().first()

    def upsert_er_diagram(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, mermaid_code: str, diagram_metadata: dict) -> Module6ArchitectureERDiagram:
        er_diagram = self.get_er_diagram(db, architecture_id)
        if not er_diagram:
            er_diagram = Module6ArchitectureERDiagram(
                architecture_id=architecture_id,
                project_id=project_id
            )
            db.add(er_diagram)
        
        er_diagram.mermaid_code = mermaid_code
        er_diagram.diagram_metadata = diagram_metadata

        db.commit()
        db.refresh(er_diagram)
        return er_diagram

    # API Specification Operations
    def get_api_spec(self, db: Session, architecture_id: uuid.UUID) -> Optional[Module6ArchitectureApiSpec]:
        stmt = select(Module6ArchitectureApiSpec).where(Module6ArchitectureApiSpec.architecture_id == architecture_id)
        return db.execute(stmt).scalars().first()

    def upsert_api_spec(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, spec_json: dict) -> Module6ArchitectureApiSpec:
        api_spec = self.get_api_spec(db, architecture_id)
        if not api_spec:
            api_spec = Module6ArchitectureApiSpec(
                architecture_id=architecture_id,
                project_id=project_id,
                openapi_version="3.1.0"
            )
            db.add(api_spec)
            
        api_spec.specification_json = spec_json
        
        db.commit()
        db.refresh(api_spec)
        return api_spec

    # System Architecture Specification Operations
    def get_system_spec(self, db: Session, architecture_id: uuid.UUID) -> Optional[Module6ArchitectureSystemSpec]:
        stmt = select(Module6ArchitectureSystemSpec).where(Module6ArchitectureSystemSpec.architecture_id == architecture_id)
        return db.execute(stmt).scalars().first()

    def upsert_system_spec(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, architecture_json: dict, mermaid_code: str) -> Module6ArchitectureSystemSpec:
        system_spec = self.get_system_spec(db, architecture_id)
        if not system_spec:
            system_spec = Module6ArchitectureSystemSpec(
                architecture_id=architecture_id,
                project_id=project_id
            )
            db.add(system_spec)
            
        system_spec.architecture_json = architecture_json
        system_spec.mermaid_code = mermaid_code
        
        db.commit()
        db.refresh(system_spec)
        return system_spec

    # Infrastructure Operations
    def get_infrastructure_profiles(self, db: Session, architecture_id: uuid.UUID) -> List[Module6ArchitectureInfrastructure]:
        stmt = select(Module6ArchitectureInfrastructure).where(Module6ArchitectureInfrastructure.architecture_id == architecture_id)
        return list(db.execute(stmt).scalars().all())

    def get_infrastructure_profile(self, db: Session, architecture_id: uuid.UUID, profile: str) -> Optional[Module6ArchitectureInfrastructure]:
        stmt = select(Module6ArchitectureInfrastructure).where(
            Module6ArchitectureInfrastructure.architecture_id == architecture_id,
            Module6ArchitectureInfrastructure.profile == profile
        )
        return db.execute(stmt).scalars().first()

    def upsert_infrastructure_profile(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, profile: str, data: dict) -> Module6ArchitectureInfrastructure:
        infra = self.get_infrastructure_profile(db, architecture_id, profile)
        if not infra:
            infra = Module6ArchitectureInfrastructure(
                architecture_id=architecture_id,
                project_id=project_id,
                profile=profile
            )
            db.add(infra)
            
        infra.fit_score = data.get('fit_score', 0)
        infra.estimated_monthly_min = data.get('estimated_monthly_min', 0)
        infra.estimated_monthly_max = data.get('estimated_monthly_max', 0)
        infra.recommendation_data = {"services": data.get('services', [])}
        infra.architecture_diagram = data.get('architecture_diagram', "")
        infra.deployment_plan = {"steps": data.get('deployment_plan', [])}
        infra.security_recommendations = {"recommendations": data.get('security_recommendations', [])}
        infra.scalability_strategy = {"strategy": data.get('scalability_strategy', [])}
        infra.disaster_recovery = data.get('disaster_recovery', {})
        
        db.commit()
        db.refresh(infra)
        return infra

    def update_infrastructure_override(self, db: Session, architecture_id: uuid.UUID, profile: str, category: str, service: str, reasoning: str) -> Optional[Module6ArchitectureInfrastructure]:
        infra = self.get_infrastructure_profile(db, architecture_id, profile)
        if not infra:
            return None
        
        overrides = infra.user_overrides or {}
        overrides[category] = {
            "service": service,
            "reasoning": reasoning
        }
        
        infra.user_overrides = overrides
        
        # SQLALchemy doesn't automatically detect dict mutation if we don't reassign or use mutabledict
        from sqlalchemy.orm.attributes import flag_modified
        flag_modified(infra, "user_overrides")
        
        db.commit()
        db.refresh(infra)
        return infra

    # Review Operations
    def get_reviews(self, db: Session, architecture_id: uuid.UUID) -> List[Module6ArchitectureReview]:
        stmt = select(Module6ArchitectureReview).where(
            Module6ArchitectureReview.architecture_id == architecture_id
        ).order_by(Module6ArchitectureReview.created_at.desc()).options(
            selectinload(Module6ArchitectureReview.findings),
            selectinload(Module6ArchitectureReview.recommendations)
        )
        return list(db.execute(stmt).scalars().all())
        
    def get_review(self, db: Session, review_id: uuid.UUID) -> Optional[Module6ArchitectureReview]:
        stmt = select(Module6ArchitectureReview).where(
            Module6ArchitectureReview.id == review_id
        ).options(
            selectinload(Module6ArchitectureReview.findings),
            selectinload(Module6ArchitectureReview.recommendations)
        )
        return db.execute(stmt).scalars().first()

    def create_review(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, review_data: dict, findings_data: List[dict], recommendations_data: List[dict]) -> Module6ArchitectureReview:
        review = Module6ArchitectureReview(
            architecture_id=architecture_id,
            project_id=project_id,
            security_score=review_data['scores'].security,
            scalability_score=review_data['scores'].scalability,
            reliability_score=review_data['scores'].reliability,
            performance_score=review_data['scores'].performance,
            infrastructure_score=review_data['scores'].infrastructure,
            ai_safety_score=review_data['scores'].ai_safety,
            overall_score=review_data['scores'].overall,
            confidence=review_data['ai_output'].confidence,
            summary=review_data['ai_output'].summary,
            status='completed'
        )
        db.add(review)
        db.flush() # get ID
        
        for f in findings_data:
            finding = Module6ArchitectureReviewFinding(
                review_id=review.id,
                rule_id=f.get('rule_id'),
                category=f['category'],
                severity=f['severity'],
                title=f['title'],
                description=f['description'],
                impact=f['impact'],
                recommendation_text=f.get('recommendation_text') or f.get('recommendation', ''),
                effort=f['effort']
            )
            db.add(finding)
            
        for r in recommendations_data:
            rec = Module6ArchitectureReviewRecommendation(
                review_id=review.id,
                title=r['title'],
                description=r['description'],
                priority=r['priority'],
                category=r['category'],
                estimated_effort=r['estimated_effort']
            )
            db.add(rec)
            
        db.commit()
        db.refresh(review)
        return review

    # Report Operations
    def get_reports(self, db: Session, architecture_id: uuid.UUID) -> List[Module6ArchitectureReport]:
        stmt = select(Module6ArchitectureReport).where(
            Module6ArchitectureReport.architecture_id == architecture_id
        ).order_by(Module6ArchitectureReport.created_at.desc())
        return list(db.execute(stmt).scalars().all())

    def get_report(self, db: Session, report_id: uuid.UUID) -> Optional[Module6ArchitectureReport]:
        stmt = select(Module6ArchitectureReport).where(Module6ArchitectureReport.id == report_id)
        return db.execute(stmt).scalars().first()

    def create_report(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, title: str, json_content: dict, markdown_content: str) -> Module6ArchitectureReport:
        
        # Get next version
        stmt = select(func.max(Module6ArchitectureReport.version)).where(
            Module6ArchitectureReport.architecture_id == architecture_id
        )
        max_version = db.execute(stmt).scalar() or 0
        
        report = Module6ArchitectureReport(
            project_id=project_id,
            architecture_id=architecture_id,
            version=max_version + 1,
            title=title,
            json_content=json_content,
            markdown_content=markdown_content,
            status='completed'
        )
        db.add(report)
        db.commit()
        db.refresh(report)
        return report

architecture_repository = ArchitectureRepository()
