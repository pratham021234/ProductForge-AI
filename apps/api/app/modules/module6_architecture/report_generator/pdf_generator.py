import io
from typing import Dict, Any
from .markdown_generator import generate_markdown

def generate_pdf(blueprint: Dict[str, Any]) -> bytes:
    """
    In a full production environment, we would use WeasyPrint or pdfkit.
    To avoid OS-level binary dependency issues in this environment, 
    we will generate a clean textual PDF representation using the built-in FPDF library if available,
    or fallback to returning a stylized HTML byte stream that the browser can print to PDF.
    
    Since we don't have guarantee of FPDF/WeasyPrint installed, we will return an HTML string 
    encoded as bytes. In a standard FastAPI setup, returning HTML with Print styles is highly effective.
    """
    
    md_content = generate_markdown(blueprint)
    
    # Very rudimentary MD to HTML conversion for the PDF fallback
    # In production, use `markdown` library
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <title>Architecture Blueprint</title>
        <style>
            body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 40px; }}
            h1 {{ color: #111; border-bottom: 2px solid #eaeaea; padding-bottom: 10px; }}
            h2 {{ color: #222; margin-top: 30px; border-bottom: 1px solid #eaeaea; padding-bottom: 5px; }}
            h3 {{ color: #444; margin-top: 20px; }}
            pre {{ background: #f6f8fa; padding: 16px; border-radius: 6px; overflow-x: auto; font-family: monospace; font-size: 13px; }}
            code {{ font-family: monospace; background: #f6f8fa; padding: 2px 4px; border-radius: 3px; }}
            @media print {{
                body {{ padding: 0; }}
                pre {{ white-space: pre-wrap; word-wrap: break-word; }}
            }}
        </style>
    </head>
    <body>
        <div class="content">
            <pre style="background: transparent; padding: 0; font-family: inherit; font-size: inherit; white-space: pre-wrap; word-wrap: break-word;">
{md_content}
            </pre>
        </div>
        <script>
            window.onload = function() {{ window.print(); }}
        </script>
    </body>
    </html>
    """
    
    return html_content.encode('utf-8')
