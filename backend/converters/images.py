"""Image conversion functions."""

import io
from pathlib import Path
from typing import Optional

from PIL import Image


def convert_image(
    content: bytes,
    source_format: str,
    target_format: str,
    filename: str = "image",
    quality: int = 85,
    max_size: Optional[tuple[int, int]] = None
) -> tuple[bytes, str]:
    """
    Convert image from one format to another.

    Returns: (converted_bytes, output_filename)
    """
    source = source_format.lower()
    target = target_format.lower()
    base_name = Path(filename).stem

    # Handle HEIC separately
    if source == "heic":
        return _convert_from_heic(content, target, base_name, quality)

    # Handle SVG separately
    if source == "svg":
        return _convert_from_svg(content, target, base_name)

    # Handle PDF output separately
    if target == "pdf":
        return _image_to_pdf(content, source, base_name)

    # Handle ICO output separately
    if target == "ico":
        return _image_to_ico(content, source, base_name)

    # Standard PIL conversion
    img = Image.open(io.BytesIO(content))

    # Resize if needed
    if max_size:
        img.thumbnail(max_size, Image.Resampling.LANCZOS)

    # Convert mode for formats that don't support alpha
    if target in ("jpg", "jpeg", "bmp") and img.mode in ("RGBA", "LA", "P"):
        background = Image.new("RGB", img.size, (255, 255, 255))
        if img.mode == "P":
            img = img.convert("RGBA")
        background.paste(img, mask=img.split()[-1] if img.mode == "RGBA" else None)
        img = background
    elif target == "png" and img.mode == "P":
        img = img.convert("RGBA")

    # Determine output format
    pil_format = _get_pil_format(target)

    # Save to bytes
    buffer = io.BytesIO()
    save_kwargs = {"format": pil_format}

    if target in ("jpg", "jpeg"):
        save_kwargs["quality"] = quality
        save_kwargs["optimize"] = True
    elif target == "webp":
        save_kwargs["quality"] = quality
    elif target == "png":
        save_kwargs["optimize"] = True

    img.save(buffer, **save_kwargs)

    return buffer.getvalue(), f"{base_name}.{target}"


def _get_pil_format(fmt: str) -> str:
    """Get PIL format name from extension."""
    mapping = {
        "jpg": "JPEG",
        "jpeg": "JPEG",
        "png": "PNG",
        "webp": "WEBP",
        "gif": "GIF",
        "bmp": "BMP",
        "tiff": "TIFF",
    }
    return mapping.get(fmt.lower(), fmt.upper())


def _convert_from_heic(content: bytes, target: str, base_name: str, quality: int) -> tuple[bytes, str]:
    """Convert HEIC to other formats."""
    try:
        from pillow_heif import register_heif_opener
        register_heif_opener()
    except ImportError:
        raise RuntimeError("pillow-heif not installed. Run: pip install pillow-heif")

    img = Image.open(io.BytesIO(content))

    if target == "pdf":
        return _pil_image_to_pdf(img, base_name)

    # Convert to target format
    if img.mode in ("RGBA", "LA"):
        if target in ("jpg", "jpeg"):
            background = Image.new("RGB", img.size, (255, 255, 255))
            background.paste(img, mask=img.split()[-1])
            img = background
        else:
            img = img.convert("RGB")

    buffer = io.BytesIO()
    pil_format = _get_pil_format(target)

    save_kwargs = {"format": pil_format}
    if target in ("jpg", "jpeg", "webp"):
        save_kwargs["quality"] = quality

    img.save(buffer, **save_kwargs)
    return buffer.getvalue(), f"{base_name}.{target}"


def _convert_from_svg(content: bytes, target: str, base_name: str) -> tuple[bytes, str]:
    """Convert SVG to raster formats."""
    try:
        import cairosvg
    except ImportError:
        raise RuntimeError("cairosvg not installed. Run: pip install cairosvg")

    if target == "png":
        png_bytes = cairosvg.svg2png(bytestring=content)
        return png_bytes, f"{base_name}.png"

    elif target == "pdf":
        pdf_bytes = cairosvg.svg2pdf(bytestring=content)
        return pdf_bytes, f"{base_name}.pdf"

    elif target in ("jpg", "jpeg", "webp", "gif"):
        # Convert to PNG first, then to target
        png_bytes = cairosvg.svg2png(bytestring=content)
        img = Image.open(io.BytesIO(png_bytes))

        if target in ("jpg", "jpeg"):
            img = img.convert("RGB")

        buffer = io.BytesIO()
        pil_format = _get_pil_format(target)
        img.save(buffer, format=pil_format)
        return buffer.getvalue(), f"{base_name}.{target}"

    raise ValueError(f"Cannot convert SVG to {target}")


def _image_to_pdf(content: bytes, source: str, base_name: str) -> tuple[bytes, str]:
    """Convert any image to PDF."""
    img = Image.open(io.BytesIO(content))
    return _pil_image_to_pdf(img, base_name)


def _pil_image_to_pdf(img: Image.Image, base_name: str) -> tuple[bytes, str]:
    """Convert PIL Image to PDF."""
    # Convert to RGB if necessary
    if img.mode in ("RGBA", "LA", "P"):
        background = Image.new("RGB", img.size, (255, 255, 255))
        if img.mode == "P":
            img = img.convert("RGBA")
        if img.mode in ("RGBA", "LA"):
            background.paste(img, mask=img.split()[-1])
        else:
            background.paste(img)
        img = background
    elif img.mode != "RGB":
        img = img.convert("RGB")

    buffer = io.BytesIO()
    img.save(buffer, format="PDF")
    return buffer.getvalue(), f"{base_name}.pdf"


def _image_to_ico(content: bytes, source: str, base_name: str) -> tuple[bytes, str]:
    """Convert image to ICO format."""
    img = Image.open(io.BytesIO(content))

    # ICO typically uses these sizes
    sizes = [(16, 16), (32, 32), (48, 48)]

    # Create multi-size ICO
    buffer = io.BytesIO()
    img.save(buffer, format="ICO", sizes=sizes)

    return buffer.getvalue(), f"{base_name}.ico"
