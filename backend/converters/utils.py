"""Utility functions for file conversion."""

import mimetypes
from pathlib import Path
from typing import Optional

# Format categories
DOCUMENT_FORMATS = {"epub", "docx", "md", "pdf", "html", "txt", "rtf"}
IMAGE_FORMATS = {"png", "jpg", "jpeg", "webp", "gif", "svg", "bmp", "tiff", "ico", "heic"}
AUDIO_FORMATS = {"mp3", "wav", "ogg", "flac", "aac", "m4a", "webm"}
DATA_FORMATS = {"json", "csv", "yaml", "yml", "xml", "toml"}

ALL_FORMATS = DOCUMENT_FORMATS | IMAGE_FORMATS | AUDIO_FORMATS | DATA_FORMATS

# Conversion mappings
CONVERSIONS = {
    # Documents
    "epub": ["md", "html", "txt", "pdf"],
    "docx": ["md", "html", "txt", "pdf"],
    "md": ["html", "txt", "pdf", "docx"],
    "pdf": ["txt", "html", "md", "png"],
    "html": ["md", "txt", "pdf"],
    "txt": ["pdf", "md", "html"],
    "rtf": ["txt", "html", "pdf"],
    # Images
    "png": ["jpg", "webp", "gif", "ico", "pdf", "bmp", "tiff"],
    "jpg": ["png", "webp", "gif", "ico", "pdf", "bmp", "tiff"],
    "jpeg": ["png", "webp", "gif", "ico", "pdf", "bmp", "tiff"],
    "webp": ["png", "jpg", "gif", "ico", "pdf"],
    "gif": ["png", "jpg", "webp", "ico", "pdf"],
    "svg": ["png", "jpg", "webp", "pdf"],
    "bmp": ["png", "jpg", "webp", "gif", "pdf"],
    "tiff": ["png", "jpg", "webp", "gif", "pdf"],
    "ico": ["png", "jpg", "webp", "gif"],
    "heic": ["png", "jpg", "webp", "pdf"],
    # Audio
    "mp3": ["wav", "ogg", "flac", "aac", "m4a"],
    "wav": ["mp3", "ogg", "flac", "aac", "m4a"],
    "ogg": ["mp3", "wav", "flac", "aac", "m4a"],
    "flac": ["mp3", "wav", "ogg", "aac", "m4a"],
    "aac": ["mp3", "wav", "ogg", "flac", "m4a"],
    "m4a": ["mp3", "wav", "ogg", "flac", "aac"],
    "webm": ["mp3", "wav", "ogg", "flac"],
    # Data
    "json": ["csv", "yaml", "xml", "toml"],
    "csv": ["json", "yaml", "xml"],
    "yaml": ["json", "csv", "xml", "toml"],
    "yml": ["json", "csv", "xml", "toml"],
    "xml": ["json", "csv", "yaml"],
    "toml": ["json", "yaml"],
}

MIME_TO_FORMAT = {
    "application/epub+zip": "epub",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "text/markdown": "md",
    "text/x-markdown": "md",
    "application/pdf": "pdf",
    "text/html": "html",
    "text/plain": "txt",
    "application/rtf": "rtf",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
    "image/bmp": "bmp",
    "image/tiff": "tiff",
    "image/x-icon": "ico",
    "image/heic": "heic",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/ogg": "ogg",
    "audio/flac": "flac",
    "audio/aac": "aac",
    "audio/mp4": "m4a",
    "audio/webm": "webm",
    "application/json": "json",
    "text/csv": "csv",
    "text/yaml": "yaml",
    "application/x-yaml": "yaml",
    "text/xml": "xml",
    "application/xml": "xml",
    "application/toml": "toml",
}


def detect_format(filename: str, mime_type: Optional[str] = None) -> Optional[str]:
    """Detect file format from filename or MIME type."""
    # Try extension first
    ext = Path(filename).suffix.lower().lstrip(".")
    if ext in ALL_FORMATS:
        return ext

    # Try MIME type
    if mime_type and mime_type in MIME_TO_FORMAT:
        return MIME_TO_FORMAT[mime_type]

    # Guess MIME type
    guessed_mime, _ = mimetypes.guess_type(filename)
    if guessed_mime and guessed_mime in MIME_TO_FORMAT:
        return MIME_TO_FORMAT[guessed_mime]

    return None


def get_category(fmt: str) -> Optional[str]:
    """Get the category of a format."""
    if fmt in DOCUMENT_FORMATS:
        return "document"
    elif fmt in IMAGE_FORMATS:
        return "image"
    elif fmt in AUDIO_FORMATS:
        return "audio"
    elif fmt in DATA_FORMATS:
        return "data"
    return None


def get_supported_conversions(source_format: Optional[str] = None) -> dict:
    """Get supported conversions, optionally filtered by source format."""
    if source_format:
        targets = CONVERSIONS.get(source_format.lower(), [])
        return {source_format: targets}
    return CONVERSIONS


def can_convert(source: str, target: str) -> bool:
    """Check if conversion from source to target is supported."""
    return target.lower() in CONVERSIONS.get(source.lower(), [])
