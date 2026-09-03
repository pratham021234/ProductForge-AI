from typing import List, Dict, Any

class MarkdownExporter:
    @staticmethod
    def generate(project_name: str, features: List[Dict[str, Any]], scope: Dict[str, Any], prds: List[Dict[str, Any]]) -> str:
        md = f"# Founder Report: {project_name}\n\n"
        md += "## Executive Summary\n"
        md += f"Generated MVP Planning Strategy for **{project_name}**.\n\n"
        
        md += "## Feature Inventory\n"
        for f in features:
            md += f"### {f['name']}\n"
            md += f"- **Category**: {f['category']}\n"
            md += f"- **Description**: {f['description']}\n\n"

        md += "## Prioritization Analysis\n"
        md += "| Feature | MoSCoW | RICE Score | ICE Score |\n"
        md += "|---|---|---|---|\n"
        for f in features:
            p = f.get('priority', {})
            md += f"| {f['name']} | {p.get('moscow', 'N/A')} | {p.get('rice_score', 'N/A')} | {p.get('ice_score', 'N/A')} |\n"
        md += "\n"
        
        md += "## MVP Scope\n"
        md += "### Build Now (MVP Launch)\n"
        for i in scope.get('BUILD_NOW', []):
            md += f"- {i}\n"
        md += "\n### Build Later (Post-Launch)\n"
        for i in scope.get('BUILD_LATER', []):
            md += f"- {i}\n"
        md += "\n### Avoid\n"
        for i in scope.get('AVOID', []):
            md += f"- {i}\n"
        md += "\n"

        md += "## Product Requirements (PRDs)\n"
        for prd in prds:
            md += f"### Feature: {prd['feature_name']}\n"
            md += f"**Problem Statement**: {prd['problem_statement']}\n\n"
            md += f"**Business Value**: {prd['business_value']}\n\n"
            
            md += "#### User Stories\n"
            for story in prd.get('user_stories', []):
                md += f"- **{story['priority']}**: {story['description']}\n"
            
            md += "\n#### Requirements\n"
            for req in prd.get('functional_requirements', []):
                md += f"- {req}\n"
            md += "\n---\n\n"

        return md

markdown_exporter = MarkdownExporter()
