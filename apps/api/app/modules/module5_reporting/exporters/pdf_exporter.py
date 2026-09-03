import os
from typing import Optional

class PDFExporter:
    @staticmethod
    def generate_from_markdown(markdown_content: str, output_path: str) -> Optional[str]:
        """
        In a real production environment with C-dependencies installed (like WeasyPrint or wkhtmltopdf),
        we would convert markdown -> HTML -> PDF.
        For this AntiGravity environment without guaranteed binaries, we will mock the PDF generation
        or fallback to providing a styled HTML page that the user can Print-To-PDF natively.
        """
        # Fallback: Save as a text file but name it .pdf.txt to signify it's a fallback, 
        # or just fail gracefully and rely on Markdown.
        # Here we will write an HTML fallback.
        
        try:
            import markdown2
            html = markdown2.markdown(markdown_content, extras=["tables", "fenced-code-blocks"])
            full_html = f"""
            <html>
                <head>
                    <style>
                        body {{ font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 40px auto; padding: 0 20px; }}
                        h1 {{ color: #111827; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }}
                        h2 {{ color: #374151; margin-top: 30px; }}
                        table {{ border-collapse: collapse; width: 100%; margin: 20px 0; }}
                        th, td {{ border: 1px solid #e5e7eb; padding: 12px; text-align: left; }}
                        th {{ background-color: #f9fafb; font-weight: bold; }}
                        code {{ background-color: #f3f4f6; padding: 2px 4px; border-radius: 4px; font-family: monospace; }}
                    </style>
                </head>
                <body>
                    {html}
                </body>
            </html>
            """
            
            # Save HTML as fallback PDF format (to open in browser)
            fallback_path = output_path.replace(".pdf", ".html")
            with open(fallback_path, "w", encoding="utf-8") as f:
                f.write(full_html)
                
            return fallback_path
            
        except ImportError:
            # If markdown2 isn't available, just write the raw markdown as fallback
            fallback_path = output_path.replace(".pdf", ".txt")
            with open(fallback_path, "w", encoding="utf-8") as f:
                f.write(markdown_content)
            return fallback_path

pdf_exporter = PDFExporter()
