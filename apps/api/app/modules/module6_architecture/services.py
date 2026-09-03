import uuid
from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.modules.module6_architecture.repository import architecture_repository
from app.modules.module6_architecture.models import Module6Architecture, Module6ArchitectureStack, Module6ArchitectureSchema, Module6ArchitectureERDiagram, Module6ArchitectureApiSpec, Module6ArchitectureSystemSpec, Module6ArchitectureInfrastructure, Module6ArchitectureReview, Module6ArchitectureReport
from app.modules.module6_architecture.schemas import ArchitectureCreate, ArchitectureUpdate, ArchitectureStackInput, ArchitectureSchemaInput, ArchitectureSchemaUpdateInput, ArchitectureInfrastructureOverrideInput
from app.modules.module6_architecture.agent import module6_architecture_stack_agent
from app.modules.module6_architecture.schema_agent import module6_architecture_schema_agent
from app.modules.module6_architecture.api_agent import module6_architecture_api_agent
from app.modules.module6_architecture.system_agent import module6_architecture_system_agent
from app.modules.module6_architecture.infra_agent import module6_architecture_infra_agent
from app.modules.module6_architecture.review_engine.normalizer import normalize_architecture
from app.modules.module6_architecture.review_engine.rules import evaluate_rules
from app.modules.module6_architecture.review_engine.ai_reviewer import AIReviewer
from app.modules.module6_architecture.review_engine.scoring import calculate_scores
from app.modules.module6_architecture.report_generator.blueprint_builder import build_blueprint_context
from app.modules.module6_architecture.report_generator.markdown_generator import generate_markdown
from app.modules.module6_architecture.sql_generator import sql_generator
from app.modules.module6_architecture.mermaid_generator import mermaid_generator
from app.services.project import project_service
from app.modules.mvp_generator.repository import mvp_generator_repository

class ArchitectureService:
    def create(self, db: Session, project_id: uuid.UUID, user_id: uuid.UUID, data: ArchitectureCreate) -> Module6Architecture:
        # Check for duplicate version in project
        existing = architecture_repository.get_by_project_and_version(db, project_id, data.version)
        if existing:
            raise HTTPException(status_code=400, detail=f"Version '{data.version}' already exists for this project.")
            
        return architecture_repository.create(db, project_id, user_id, data)

    def get(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6Architecture:
        arch = architecture_repository.get_by_id(db, architecture_id)
        if not arch or arch.project_id != project_id:
            raise HTTPException(status_code=404, detail="Architecture not found")
        return arch

    def list_project_architectures(self, db: Session, project_id: uuid.UUID) -> List[Module6Architecture]:
        return architecture_repository.get_by_project(db, project_id)

    def update(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, data: ArchitectureUpdate) -> Module6Architecture:
        arch = self.get(db, project_id, architecture_id)
        
        # Check for duplicate version if version is being updated
        if data.version and data.version != arch.version:
            existing = architecture_repository.get_by_project_and_version(db, project_id, data.version)
            if existing:
                raise HTTPException(status_code=400, detail=f"Version '{data.version}' already exists for this project.")
                
        return architecture_repository.update(db, arch, data)

    def delete(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> None:
        arch = self.get(db, project_id, architecture_id)
        architecture_repository.delete(db, arch.id)

    # Stack Operations
    def get_stack(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureStack:
        # Validate architecture ownership
        self.get(db, project_id, architecture_id)
        stack = architecture_repository.get_stack(db, architecture_id)
        if not stack:
            raise HTTPException(status_code=404, detail="Tech stack recommendation not found.")
        return stack

    async def generate_stack(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, data: ArchitectureStackInput) -> Module6ArchitectureStack:
        # Validate architecture ownership
        self.get(db, project_id, architecture_id)

        # Call AI Agent
        context_data = data.model_dump()
        ai_output = await module6_architecture_stack_agent.generate_stack(context_data)
        
        confidence = ai_output.get("confidence_score", 0.0)

        # Persist
        return architecture_repository.upsert_stack(db, project_id, architecture_id, data, ai_output, confidence)

    # Schema Operations
    def get_db_schema(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureSchema:
        self.get(db, project_id, architecture_id)
        db_schema = architecture_repository.get_db_schema(db, architecture_id)
        if not db_schema:
            raise HTTPException(status_code=404, detail="Database schema not found.")
        return db_schema

    async def generate_db_schema(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, data: ArchitectureSchemaInput) -> Module6ArchitectureSchema:
        self.get(db, project_id, architecture_id)
        
        project = project_service.get_project(db, project_id)
        
        # We should really grab validation, MVP features, etc from other modules, 
        # but for Phase 6.3 we will mock the gathering or just use basic project info.
        context_data = {
            "project_name": project.name,
            "project_description": project.description,
            "additional_requirements": data.additional_requirements,
            "mvp_features": ["Lead Management", "Deal Tracking", "User Management"] # Mocked MVP features
        }

        # Call AI
        schema_json = await module6_architecture_schema_agent.generate_schema(context_data)
        
        # Generate SQL Deterministically
        sql_ddl = sql_generator.generate_ddl(schema_json)

        return architecture_repository.upsert_db_schema(db, project_id, architecture_id, data, schema_json, sql_ddl)

    def update_db_schema(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, data: ArchitectureSchemaUpdateInput) -> Module6ArchitectureSchema:
        db_schema = self.get_db_schema(db, project_id, architecture_id)
        
        # Regenerate SQL Deterministically based on updated JSON
        sql_ddl = sql_generator.generate_ddl(data.schema_json)
        
        return architecture_repository.update_db_schema_json(db, db_schema, data.schema_json, sql_ddl)

    # ER Diagram Operations
    def get_er_diagram(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureERDiagram:
        self.get(db, project_id, architecture_id)
        er_diagram = architecture_repository.get_er_diagram(db, architecture_id)
        if not er_diagram:
            raise HTTPException(status_code=404, detail="ER Diagram not found.")
        return er_diagram

    def generate_er_diagram(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureERDiagram:
        # Require DB Schema to exist first
        try:
            db_schema = self.get_db_schema(db, project_id, architecture_id)
        except HTTPException:
            raise HTTPException(status_code=400, detail="Database schema must be generated before creating an ER diagram.")
            
        schema_json = db_schema.schema_json
        
        # Deterministically parse and generate Mermaid code
        mermaid_code = mermaid_generator.generate_diagram(schema_json)
        
        metadata = {
            "entities": len(schema_json.get("tables", [])),
            "relationships": len(schema_json.get("relationships", [])),
            "generated_from_schema": True
        }
        
        return architecture_repository.upsert_er_diagram(db, project_id, architecture_id, mermaid_code, metadata)

    # API Spec Operations
    def get_api_spec(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureApiSpec:
        self.get(db, project_id, architecture_id)
        api_spec = architecture_repository.get_api_spec(db, architecture_id)
        if not api_spec:
            raise HTTPException(status_code=404, detail="API Specification not found.")
        return api_spec

    def generate_api_spec(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureApiSpec:
        project = project_service.get_project(db, project_id, project_id) # Needs better user validation if passing user_id
        
        # Get DB Schema
        try:
            db_schema = self.get_db_schema(db, project_id, architecture_id)
        except HTTPException:
            raise HTTPException(status_code=400, detail="Database schema must be generated before creating an API Specification.")
            
        # Get MVP Features
        mvp = mvp_generator_repository.get_latest_by_project(db, project_id)
        mvp_features = mvp.mvp_scope.get("build_now", []) if mvp else []
        
        project_data = {
            "name": project.name,
            "description": project.description
        }
        
        spec_data = module6_architecture_api_agent.generate_api_spec(project_data, mvp_features, db_schema.schema_json)
        
        # Dump model to dict
        spec_json = spec_data.model_dump(by_alias=True, exclude_none=True)
        
        return architecture_repository.upsert_api_spec(db, project_id, architecture_id, spec_json)

    # System Architecture Spec Operations
    def get_system_spec(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureSystemSpec:
        self.get(db, project_id, architecture_id)
        system_spec = architecture_repository.get_system_spec(db, architecture_id)
        if not system_spec:
            raise HTTPException(status_code=404, detail="System Architecture not found.")
        return system_spec

    def generate_system_spec(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureSystemSpec:
        project = project_service.get_project(db, project_id, project_id) # Needs better user validation if passing user_id
        
        # Gather all context gently (none of these strictly required, but highly recommended)
        tech_stack = architecture_repository.get_stack(db, architecture_id)
        db_schema = architecture_repository.get_db_schema(db, architecture_id)
        api_spec = architecture_repository.get_api_spec(db, architecture_id)
        
        tech_stack_data = tech_stack.stack_json if tech_stack else None
        db_schema_data = db_schema.schema_json if db_schema else None
        api_spec_data = api_spec.specification_json if api_spec else None
            
        # Get MVP Features
        mvp = mvp_generator_repository.get_latest_by_project(db, project_id)
        mvp_features = mvp.mvp_scope.get("build_now", []) if mvp else []
        
        project_data = {
            "name": project.name,
            "description": project.description
        }
        
        system_data = module6_architecture_system_agent.generate_system_spec(
            project_data=project_data, 
            mvp_features=mvp_features, 
            tech_stack=tech_stack_data, 
            db_schema=db_schema_data, 
            api_spec=api_spec_data
        )
        
        # Extract Mermaid
        mermaid_code = system_data.mermaid
        
        # Dump model to dict
        system_json = system_data.model_dump(exclude={"mermaid"}, exclude_none=True)
        
        return architecture_repository.upsert_system_spec(db, project_id, architecture_id, system_json, mermaid_code)

    # Infrastructure Operations
    def get_infrastructure(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> List[Module6ArchitectureInfrastructure]:
        self.get(db, project_id, architecture_id)
        return architecture_repository.get_infrastructure_profiles(db, architecture_id)
        
    def generate_infrastructure(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> List[Module6ArchitectureInfrastructure]:
        project = project_service.get_project(db, project_id, project_id) # Needs better user validation if passing user_id
        
        # Gather all context gently (none of these strictly required, but highly recommended)
        tech_stack = architecture_repository.get_stack(db, architecture_id)
        system_spec = architecture_repository.get_system_spec(db, architecture_id)
        
        tech_stack_data = tech_stack.stack_json if tech_stack else None
        system_spec_data = system_spec.architecture_json if system_spec else None
            
        # Get MVP Features
        mvp = mvp_generator_repository.get_latest_by_project(db, project_id)
        mvp_features = mvp.mvp_scope.get("build_now", []) if mvp else []
        
        project_data = {
            "name": project.name,
            "description": project.description
        }
        
        # Generate 3 profiles sequentially to preserve token space and reliability
        profiles = ['small', 'growth', 'enterprise']
        results = []
        
        for profile_name in profiles:
            infra_data = module6_architecture_infra_agent.generate_profile(
                profile=profile_name,
                project_data=project_data, 
                mvp_features=mvp_features, 
                tech_stack=tech_stack_data, 
                system_spec=system_spec_data
            )
            
            # Dump to dict
            infra_json = infra_data.model_dump(exclude_none=True)
            saved = architecture_repository.upsert_infrastructure_profile(db, project_id, architecture_id, profile_name, infra_json)
            results.append(saved)
            
        return results

    def override_infrastructure(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, profile: str, data: ArchitectureInfrastructureOverrideInput) -> Module6ArchitectureInfrastructure:
        self.get(db, project_id, architecture_id) # Validates access
        updated = architecture_repository.update_infrastructure_override(
            db, 
            architecture_id, 
            profile, 
            data.category, 
            data.service, 
            data.reasoning or "User Override"
        )
        if not updated:
            raise HTTPException(status_code=404, detail="Infrastructure profile not found.")
        return updated

    # Architecture Review Operations
    def get_reviews(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> List[Module6ArchitectureReview]:
        self.get(db, project_id, architecture_id)
        return architecture_repository.get_reviews(db, architecture_id)

    def get_review(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, review_id: uuid.UUID) -> Module6ArchitectureReview:
        self.get(db, project_id, architecture_id)
        review = architecture_repository.get_review(db, review_id)
        if not review or review.architecture_id != architecture_id:
            raise HTTPException(status_code=404, detail="Review not found.")
        return review

    def generate_review(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureReview:
        project = project_service.get_project(db, project_id, project_id) # Needs better user validation
        
        # 1. Fetch all architecture contexts
        tech_stack = architecture_repository.get_stack(db, architecture_id)
        db_schema = architecture_repository.get_db_schema(db, architecture_id)
        api_spec = architecture_repository.get_api_spec(db, architecture_id)
        system_spec = architecture_repository.get_system_spec(db, architecture_id)
        infra_profiles = architecture_repository.get_infrastructure_profiles(db, architecture_id)
        
        mvp = mvp_generator_repository.get_latest_by_project(db, project_id)
        
        # 2. Normalize
        norm = normalize_architecture(
            stack_data=tech_stack.stack_json if tech_stack else {},
            db_schema_data=db_schema.schema_json if db_schema else {},
            api_spec_data=api_spec.specification_json if api_spec else {},
            system_spec_data=system_spec.architecture_json if system_spec else {},
            infra_data=[i.recommendation_data for i in infra_profiles],
            mvp_features=mvp.mvp_scope.get("build_now", []) if mvp else []
        )
        
        # 3. Deterministic Rules
        det_findings = evaluate_rules(norm)
        
        # 4. AI Review
        ai_reviewer = AIReviewer()
        project_data = {"name": project.name, "description": project.description}
        ai_output = ai_reviewer.review(norm, project_data)
        
        # 5. Scoring Engine
        scores = calculate_scores(det_findings, ai_output)
        
        # 6. Persist
        review_data = {
            "scores": scores,
            "ai_output": ai_output
        }
        
        findings_data = [f.__dict__ for f in det_findings] + [f.model_dump() for f in ai_output.findings]
        recs_data = [r.model_dump() for r in ai_output.top_recommendations]
        
        return architecture_repository.create_review(
            db, 
            project_id, 
            architecture_id, 
            review_data, 
            findings_data, 
            recs_data
        )

    # Architecture Report Operations
    def get_reports(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> List[Module6ArchitectureReport]:
        self.get(db, project_id, architecture_id)
        return architecture_repository.get_reports(db, architecture_id)

    def get_report(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID, report_id: uuid.UUID) -> Module6ArchitectureReport:
        self.get(db, project_id, architecture_id)
        report = architecture_repository.get_report(db, report_id)
        if not report or report.architecture_id != architecture_id:
            raise HTTPException(status_code=404, detail="Report not found.")
        return report

    def generate_report(self, db: Session, project_id: uuid.UUID, architecture_id: uuid.UUID) -> Module6ArchitectureReport:
        project = project_service.get_project(db, project_id, project_id)
        mvp = mvp_generator_repository.get_latest_by_project(db, project_id)
        
        tech_stack = architecture_repository.get_stack(db, architecture_id)
        db_schema = architecture_repository.get_db_schema(db, architecture_id)
        api_spec = architecture_repository.get_api_spec(db, architecture_id)
        system_spec = architecture_repository.get_system_spec(db, architecture_id)
        infra_profiles = architecture_repository.get_infrastructure_profiles(db, architecture_id)
        reviews = architecture_repository.get_reviews(db, architecture_id)
        
        blueprint_json = build_blueprint_context(
            project=project,
            mvp=mvp,
            tech_stack=tech_stack,
            db_schema=db_schema,
            api_spec=api_spec,
            system_spec=system_spec,
            infra_profiles=infra_profiles,
            reviews=reviews
        )
        
        markdown_str = generate_markdown(blueprint_json)
        
        return architecture_repository.create_report(
            db, 
            project_id, 
            architecture_id, 
            f"Architecture Blueprint - {project.name}",
            blueprint_json, 
            markdown_str
        )

architecture_service = ArchitectureService()
