"""Document conversion functions."""

import io
import tempfile
from pathlib import Path
from typing import BinaryIO

import markdown
from bs4 import BeautifulSoup
import html2text


def convert_document(
    content: bytes,
    source_format: str,
    target_format: str,
    filename: str = "document"
) -> tuple[bytes, str]:
    """
    Convert document from one format to another.

    Returns: (converted_bytes, output_filename)
    """
    source = source_format.lower()
    target = target_format.lower()

    # Dispatch to appropriate converter
    if source == "md":
        return _convert_from_markdown(content, target, filename)
    elif source == "html":
        return _convert_from_html(content, target, filename)
    elif source == "txt":
        return _convert_from_txt(content, target, filename)
    elif source == "docx":
        return _convert_from_docx(content, target, filename)
    elif source == "pdf":
        return _convert_from_pdf(content, target, filename)
    elif source == "epub":
        return _convert_from_epub(content, target, filename)
    elif source == "rtf":
        return _convert_from_rtf(content, target, filename)
    else:
        raise ValueError(f"Unsupported source format: {source}")


def _convert_from_markdown(content: bytes, target: str, filename: str) -> tuple[bytes, str]:
    """Convert Markdown to other formats."""
    md_text = content.decode("utf-8")
    base_name = Path(filename).stem

    if target == "html":
        html = markdown.markdown(md_text, extensions=["tables", "fenced_code"])
        full_html = f"""<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>{base_name}</title></head>
<body>{html}</body>
</html>"""
        return full_html.encode("utf-8"), f"{base_name}.html"

    elif target == "txt":
        # Strip markdown formatting
        html = markdown.markdown(md_text)
        h = html2text.HTML2Text()
        h.ignore_links = True
        text = h.handle(html)
        return text.encode("utf-8"), f"{base_name}.txt"

    elif target == "pdf":
        return _html_to_pdf(markdown.markdown(md_text), base_name)

    elif target == "docx":
        return _markdown_to_docx(md_text, base_name)

    raise ValueError(f"Cannot convert Markdown to {target}")


def _convert_from_html(content: bytes, target: str, filename: str) -> tuple[bytes, str]:
    """Convert HTML to other formats."""
    html_text = content.decode("utf-8")
    base_name = Path(filename).stem

    if target == "md":
        h = html2text.HTML2Text()
        h.ignore_links = False
        md = h.handle(html_text)
        return md.encode("utf-8"), f"{base_name}.md"

    elif target == "txt":
        soup = BeautifulSoup(html_text, "html.parser")
        text = soup.get_text(separator="\n")
        return text.encode("utf-8"), f"{base_name}.txt"

    elif target == "pdf":
        return _html_to_pdf(html_text, base_name)

    raise ValueError(f"Cannot convert HTML to {target}")


def _convert_from_txt(content: bytes, target: str, filename: str) -> tuple[bytes, str]:
    """Convert plain text to other formats."""
    text = content.decode("utf-8")
    base_name = Path(filename).stem

    if target == "md":
        # Wrap in markdown
        md = f"# {base_name}\n\n{text}"
        return md.encode("utf-8"), f"{base_name}.md"

    elif target == "html":
        lines = text.split("\n")
        html_lines = [f"<p>{line}</p>" if line.strip() else "<br>" for line in lines]
        html = f"""<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>{base_name}</title></head>
<body>{"".join(html_lines)}</body>
</html>"""
        return html.encode("utf-8"), f"{base_name}.html"

    elif target == "pdf":
        html = f"<pre>{text}</pre>"
        return _html_to_pdf(html, base_name)

    raise ValueError(f"Cannot convert TXT to {target}")


def _convert_from_docx(content: bytes, target: str, filename: str) -> tuple[bytes, str]:
    """Convert DOCX to other formats."""
    from docx import Document

    base_name = Path(filename).stem
    doc = Document(io.BytesIO(content))

    # Extract text
    paragraphs = [p.text for p in doc.paragraphs]
    text = "\n\n".join(paragraphs)

    if target == "txt":
        return text.encode("utf-8"), f"{base_name}.txt"

    elif target == "md":
        # Simple conversion - paragraphs to markdown
        md_lines = []
        for p in doc.paragraphs:
            if p.style.name.startswith("Heading"):
                level = int(p.style.name[-1]) if p.style.name[-1].isdigit() else 1
                md_lines.append(f"{'#' * level} {p.text}")
            else:
                md_lines.append(p.text)
        return "\n\n".join(md_lines).encode("utf-8"), f"{base_name}.md"

    elif target == "html":
        html_parts = []
        for p in doc.paragraphs:
            if p.style.name.startswith("Heading"):
                level = int(p.style.name[-1]) if p.style.name[-1].isdigit() else 1
                html_parts.append(f"<h{level}>{p.text}</h{level}>")
            else:
                html_parts.append(f"<p>{p.text}</p>")
        html = f"""<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>{base_name}</title></head>
<body>{"".join(html_parts)}</body>
</html>"""
        return html.encode("utf-8"), f"{base_name}.html"

    elif target == "pdf":
        html_parts = [f"<p>{p.text}</p>" for p in doc.paragraphs]
        return _html_to_pdf("".join(html_parts), base_name)

    raise ValueError(f"Cannot convert DOCX to {target}")


def _convert_from_pdf(content: bytes, target: str, filename: str) -> tuple[bytes, str]:
    """Convert PDF to other formats."""
    import pdfplumber

    base_name = Path(filename).stem

    with pdfplumber.open(io.BytesIO(content)) as pdf:
        text_parts = []
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
        full_text = "\n\n".join(text_parts)

    if target == "txt":
        return full_text.encode("utf-8"), f"{base_name}.txt"

    elif target == "md":
        md = f"# {base_name}\n\n{full_text}"
        return md.encode("utf-8"), f"{base_name}.md"

    elif target == "html":
        paragraphs = full_text.split("\n\n")
        html_parts = [f"<p>{p.replace(chr(10), '<br>')}</p>" for p in paragraphs]
        html = f"""<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>{base_name}</title></head>
<body>{"".join(html_parts)}</body>
</html>"""
        return html.encode("utf-8"), f"{base_name}.html"

    elif target == "png":
        # Convert first page to image
        return _pdf_to_image(content, base_name)

    raise ValueError(f"Cannot convert PDF to {target}")


def _convert_from_epub(content: bytes, target: str, filename: str) -> tuple[bytes, str]:
    """Convert EPUB to other formats."""
    import ebooklib
    from ebooklib import epub

    base_name = Path(filename).stem
    book = epub.read_epub(io.BytesIO(content))

    # Extract HTML content
    html_parts = []
    for item in book.get_items():
        if item.get_type() == ebooklib.ITEM_DOCUMENT:
            html_parts.append(item.get_content().decode("utf-8"))

    combined_html = "\n".join(html_parts)
    soup = BeautifulSoup(combined_html, "html.parser")

    if target == "txt":
        text = soup.get_text(separator="\n")
        return text.encode("utf-8"), f"{base_name}.txt"

    elif target == "md":
        h = html2text.HTML2Text()
        md = h.handle(combined_html)
        return md.encode("utf-8"), f"{base_name}.md"

    elif target == "html":
        return combined_html.encode("utf-8"), f"{base_name}.html"

    elif target == "pdf":
        return _html_to_pdf(combined_html, base_name)

    raise ValueError(f"Cannot convert EPUB to {target}")


def _convert_from_rtf(content: bytes, target: str, filename: str) -> tuple[bytes, str]:
    """Convert RTF to other formats."""
    base_name = Path(filename).stem

    # Simple RTF to text extraction
    rtf_text = content.decode("utf-8", errors="ignore")

    # Basic RTF parsing - remove control words
    import re
    text = re.sub(r'\\[a-z]+\d*\s?', ' ', rtf_text)
    text = re.sub(r'[{}]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()

    if target == "txt":
        return text.encode("utf-8"), f"{base_name}.txt"

    elif target == "html":
        html = f"""<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>{base_name}</title></head>
<body><p>{text}</p></body>
</html>"""
        return html.encode("utf-8"), f"{base_name}.html"

    elif target == "pdf":
        return _html_to_pdf(f"<p>{text}</p>", base_name)

    raise ValueError(f"Cannot convert RTF to {target}")


def _html_to_pdf(html: str, base_name: str) -> tuple[bytes, str]:
    """Convert HTML to PDF using WeasyPrint."""
    try:
        from weasyprint import HTML
        pdf_bytes = HTML(string=html).write_pdf()
        return pdf_bytes, f"{base_name}.pdf"
    except ImportError:
        raise RuntimeError("WeasyPrint not installed. Run: pip install weasyprint")


def _markdown_to_docx(md_text: str, base_name: str) -> tuple[bytes, str]:
    """Convert Markdown to DOCX."""
    from docx import Document

    doc = Document()

    # Simple parsing
    lines = md_text.split("\n")
    for line in lines:
        if line.startswith("# "):
            doc.add_heading(line[2:], level=1)
        elif line.startswith("## "):
            doc.add_heading(line[3:], level=2)
        elif line.startswith("### "):
            doc.add_heading(line[4:], level=3)
        elif line.strip():
            doc.add_paragraph(line)

    buffer = io.BytesIO()
    doc.save(buffer)
    return buffer.getvalue(), f"{base_name}.docx"


def _pdf_to_image(content: bytes, base_name: str) -> tuple[bytes, str]:
    """Convert first page of PDF to PNG."""
    import fitz  # PyMuPDF

    doc = fitz.open(stream=content, filetype="pdf")
    page = doc[0]
    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))

    return pix.tobytes("png"), f"{base_name}.png"
