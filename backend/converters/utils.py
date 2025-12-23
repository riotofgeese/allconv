"""Utility functions for file conversion."""

import mimetypes
from pathlib import Path
from typing import Optional

# Format categories
DOCUMENT_FORMATS = {"epub", "docx", "doc", "odt", "md", "pdf", "html", "txt", "rtf", "tex", "latex"}
IMAGE_FORMATS = {"png", "jpg", "jpeg", "webp", "gif", "svg", "bmp", "tiff", "ico", "heic", "heif", "avif", "jxl", "psd"}
AUDIO_FORMATS = {"mp3", "wav", "ogg", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac", "ape", "ac3", "amr"}
VIDEO_FORMATS = {"mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "3gp", "mpeg", "mpg", "ogv", "ts", "vob"}
DATA_FORMATS = {"json", "csv", "yaml", "yml", "xml", "toml", "ini", "ndjson", "jsonl", "xlsx", "xls", "tsv"}
ARCHIVE_FORMATS = {"zip", "tar", "gz", "7z", "rar", "bz2", "xz"}

ALL_FORMATS = DOCUMENT_FORMATS | IMAGE_FORMATS | AUDIO_FORMATS | VIDEO_FORMATS | DATA_FORMATS | ARCHIVE_FORMATS

# Conversion mappings - expanded
CONVERSIONS = {
    # Documents
    "epub": ["md", "html", "txt", "pdf", "docx"],
    "docx": ["md", "html", "txt", "pdf", "odt", "rtf", "epub"],
    "doc": ["docx", "pdf", "html", "txt", "odt", "rtf"],
    "odt": ["docx", "pdf", "html", "txt", "md", "rtf"],
    "md": ["html", "txt", "pdf", "docx", "epub", "rtf"],
    "pdf": ["txt", "html", "md", "png", "jpg", "docx"],
    "html": ["md", "txt", "pdf", "docx", "epub"],
    "txt": ["pdf", "md", "html", "docx", "rtf"],
    "rtf": ["txt", "html", "pdf", "docx", "md"],
    "tex": ["pdf", "html", "docx"],
    "latex": ["pdf", "html", "docx"],

    # Images
    "png": ["jpg", "webp", "gif", "ico", "pdf", "bmp", "tiff", "avif", "jxl"],
    "jpg": ["png", "webp", "gif", "ico", "pdf", "bmp", "tiff", "avif", "jxl"],
    "jpeg": ["png", "webp", "gif", "ico", "pdf", "bmp", "tiff", "avif", "jxl"],
    "webp": ["png", "jpg", "gif", "ico", "pdf", "bmp", "tiff", "avif", "jxl"],
    "gif": ["png", "jpg", "webp", "ico", "pdf", "mp4", "webm"],
    "svg": ["png", "jpg", "webp", "pdf", "ico", "avif"],
    "bmp": ["png", "jpg", "webp", "gif", "pdf", "tiff", "ico", "avif"],
    "tiff": ["png", "jpg", "webp", "gif", "pdf", "bmp", "ico", "avif"],
    "ico": ["png", "jpg", "webp", "gif", "bmp"],
    "heic": ["png", "jpg", "webp", "pdf", "gif", "avif", "jxl"],
    "heif": ["png", "jpg", "webp", "pdf", "gif", "avif", "jxl"],
    "avif": ["png", "jpg", "webp", "gif", "bmp", "tiff", "jxl"],
    "jxl": ["png", "jpg", "webp", "avif", "gif", "bmp", "tiff"],
    "psd": ["png", "jpg", "webp", "pdf", "tiff"],

    # Audio
    "mp3": ["wav", "ogg", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac", "ac3"],
    "wav": ["mp3", "ogg", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac", "ac3"],
    "ogg": ["mp3", "wav", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac"],
    "flac": ["mp3", "wav", "ogg", "aac", "m4a", "wma", "opus", "aiff", "alac"],
    "aac": ["mp3", "wav", "ogg", "flac", "m4a", "wma", "opus", "aiff"],
    "m4a": ["mp3", "wav", "ogg", "flac", "aac", "wma", "opus", "aiff", "alac"],
    "wma": ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus"],
    "opus": ["mp3", "wav", "ogg", "flac", "aac", "m4a", "aiff"],
    "aiff": ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus", "alac"],
    "alac": ["mp3", "wav", "ogg", "flac", "aac", "m4a", "aiff"],
    "ape": ["mp3", "wav", "ogg", "flac", "aac", "m4a"],
    "ac3": ["mp3", "wav", "ogg", "flac", "aac", "m4a"],
    "amr": ["mp3", "wav", "ogg", "aac", "m4a"],

    # Video - with audio extraction
    "mp4": ["mkv", "avi", "mov", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a", "ts", "3gp"],
    "mkv": ["mp4", "avi", "mov", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a", "ts"],
    "avi": ["mp4", "mkv", "mov", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a"],
    "mov": ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a"],
    "wmv": ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac"],
    "flv": ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "aac"],
    "webm": ["mp4", "mkv", "avi", "mov", "gif", "mp3", "wav", "ogg", "flac", "aac", "opus"],
    "m4v": ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "aac", "m4a"],
    "3gp": ["mp4", "mkv", "avi", "webm", "mp3", "wav", "aac"],
    "mpeg": ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "aac"],
    "mpg": ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "aac"],
    "ogv": ["mp4", "mkv", "webm", "gif", "ogg", "mp3", "wav"],
    "ts": ["mp4", "mkv", "avi", "webm", "mp3", "wav", "aac"],
    "vob": ["mp4", "mkv", "avi", "mp3", "wav", "ac3"],

    # Data
    "json": ["csv", "yaml", "xml", "toml", "xlsx", "tsv", "ndjson"],
    "csv": ["json", "yaml", "xml", "xlsx", "tsv"],
    "yaml": ["json", "csv", "xml", "toml", "xlsx"],
    "yml": ["json", "csv", "xml", "toml", "xlsx"],
    "xml": ["json", "csv", "yaml", "xlsx"],
    "toml": ["json", "yaml", "xml"],
    "ini": ["json", "yaml", "toml"],
    "ndjson": ["json", "csv", "xlsx"],
    "jsonl": ["json", "csv", "xlsx"],
    "xlsx": ["csv", "json", "yaml", "xml", "tsv"],
    "xls": ["csv", "json", "yaml", "xml", "xlsx", "tsv"],
    "tsv": ["csv", "json", "yaml", "xlsx"],

    # Archives
    "zip": ["tar", "gz", "7z"],
    "tar": ["zip", "gz", "bz2", "xz"],
    "gz": ["zip", "tar"],
    "7z": ["zip", "tar"],
    "rar": ["zip", "tar", "7z"],
    "bz2": ["zip", "tar", "gz"],
    "xz": ["zip", "tar", "gz"],
}

MIME_TO_FORMAT = {
    # Documents
    "application/epub+zip": "epub",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "application/msword": "doc",
    "application/vnd.oasis.opendocument.text": "odt",
    "text/markdown": "md",
    "text/x-markdown": "md",
    "application/pdf": "pdf",
    "text/html": "html",
    "text/plain": "txt",
    "application/rtf": "rtf",
    "application/x-tex": "tex",
    "application/x-latex": "latex",

    # Images
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
    "image/bmp": "bmp",
    "image/tiff": "tiff",
    "image/x-icon": "ico",
    "image/heic": "heic",
    "image/heif": "heif",
    "image/avif": "avif",
    "image/jxl": "jxl",
    "image/vnd.adobe.photoshop": "psd",

    # Audio
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/ogg": "ogg",
    "audio/flac": "flac",
    "audio/aac": "aac",
    "audio/mp4": "m4a",
    "audio/x-ms-wma": "wma",
    "audio/opus": "opus",
    "audio/aiff": "aiff",
    "audio/x-aiff": "aiff",

    # Video
    "video/mp4": "mp4",
    "video/x-matroska": "mkv",
    "video/x-msvideo": "avi",
    "video/quicktime": "mov",
    "video/x-ms-wmv": "wmv",
    "video/x-flv": "flv",
    "video/webm": "webm",
    "video/x-m4v": "m4v",
    "video/3gpp": "3gp",
    "video/mpeg": "mpeg",
    "video/ogg": "ogv",
    "video/mp2t": "ts",

    # Data
    "application/json": "json",
    "text/csv": "csv",
    "text/yaml": "yaml",
    "application/x-yaml": "yaml",
    "text/xml": "xml",
    "application/xml": "xml",
    "application/toml": "toml",
    "text/x-ini": "ini",
    "application/x-ndjson": "ndjson",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "application/vnd.ms-excel": "xls",
    "text/tab-separated-values": "tsv",

    # Archives
    "application/zip": "zip",
    "application/x-tar": "tar",
    "application/gzip": "gz",
    "application/x-7z-compressed": "7z",
    "application/vnd.rar": "rar",
    "application/x-bzip2": "bz2",
    "application/x-xz": "xz",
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
    fmt = fmt.lower()
    if fmt in DOCUMENT_FORMATS:
        return "document"
    elif fmt in IMAGE_FORMATS:
        return "image"
    elif fmt in AUDIO_FORMATS:
        return "audio"
    elif fmt in VIDEO_FORMATS:
        return "video"
    elif fmt in DATA_FORMATS:
        return "data"
    elif fmt in ARCHIVE_FORMATS:
        return "archive"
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
