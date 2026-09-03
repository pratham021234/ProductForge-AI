import json
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from io import BytesIO

class ResearchExportService:
    def export_json(self, dashboard_data: dict) -> str:
        return json.dumps(dashboard_data, indent=2)

    def export_markdown(self, dashboard_data: dict) -> str:
        md = f"# Research Intelligence Report\n\n"
        
        if dashboard_data.get('insights'):
            insights = dashboard_data['insights']
            md += "## Executive Summary\n"
            md += f"- **Primary Buyer**: {insights.get('primary_buyer', 'N/A')}\n"
            md += f"- **Top Pain Point**: {insights.get('top_pain_point', 'N/A')}\n"
            md += f"- **Biggest Opportunity**: {insights.get('biggest_opportunity', 'N/A')}\n"
            md += f"- **Primary Goal**: {insights.get('primary_goal', 'N/A')}\n"
            md += f"- **Positioning**: {insights.get('positioning', 'N/A')}\n\n"
            
            if insights.get('recommendations_json'):
                md += "## Strategic Recommendations\n"
                for cat, recs in insights['recommendations_json'].items():
                    md += f"### {cat}\n"
                    for rec in recs:
                        md += f"- {rec}\n"
                md += "\n"

        if dashboard_data.get('personas'):
            md += "## Personas\n"
            for p in dashboard_data['personas']:
                md += f"### {p.get('name', 'Unnamed')} - {p.get('role', 'N/A')}\n"
                if p.get('goals'): md += f"- **Goals**: {', '.join(p['goals'])}\n"
                if p.get('pain_points'): md += f"- **Pain Points**: {', '.join(p['pain_points'])}\n"
            md += "\n"

        return md

    def export_pdf(self, dashboard_data: dict) -> bytes:
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()
        Story = []

        Story.append(Paragraph("Research Intelligence Report", styles['Title']))
        Story.append(Spacer(1, 12))

        if dashboard_data.get('insights'):
            insights = dashboard_data['insights']
            Story.append(Paragraph("Executive Summary", styles['Heading2']))
            Story.append(Paragraph(f"<b>Primary Buyer:</b> {insights.get('primary_buyer', 'N/A')}", styles['Normal']))
            Story.append(Paragraph(f"<b>Top Pain Point:</b> {insights.get('top_pain_point', 'N/A')}", styles['Normal']))
            Story.append(Paragraph(f"<b>Biggest Opportunity:</b> {insights.get('biggest_opportunity', 'N/A')}", styles['Normal']))
            Story.append(Paragraph(f"<b>Positioning:</b> {insights.get('positioning', 'N/A')}", styles['Normal']))
            Story.append(Spacer(1, 12))

            if insights.get('recommendations_json'):
                Story.append(Paragraph("Strategic Recommendations", styles['Heading2']))
                for cat, recs in insights['recommendations_json'].items():
                    Story.append(Paragraph(cat, styles['Heading3']))
                    for rec in recs:
                        Story.append(Paragraph(f"- {rec}", styles['Normal']))
                Story.append(Spacer(1, 12))
        
        # Add a note about complete JSON/MD
        Story.append(Paragraph("This is a summary PDF. For full data (ICP, Personas, JTBD, Journey), please refer to the Markdown or JSON export.", styles['Italic']))

        doc.build(Story)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        return pdf_bytes

research_export_service = ResearchExportService()
