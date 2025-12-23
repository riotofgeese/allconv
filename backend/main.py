"""AllConv FastAPI Backend - Universal File Converter API."""

import io
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, JSONResponse

from converters import (
    convert_document,
    convert_image,
    convert_audio,
    convert_video,
    convert_data,
    detect_format,
    get_supported_conversions,
)
from converters.utils import (
    DOCUMENT_FORMATS,
    IMAGE_FORMATS,
    AUDIO_FORMATS,
    VIDEO_FORMATS,
    DATA_FORMATS,
    ARCHIVE_FORMATS,
    can_convert,
    get_category,
)

app = FastAPI(
    title="AllConv API",
    description="Privacy-first universal file converter. Convert documents, images, audio, video, and data files.",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """API root endpoint."""
    return {
        "name": "AllConv API",
        "version": "2.0.0",
        "description": "Universal file converter API - 60+ formats supported",
        "endpoints": {
            "convert": "POST /convert - Convert a file",
            "formats": "GET /formats - List supported formats",
            "conversions": "GET /conversions - List supported conversions",
        },
        "features": [
            "Video to audio extraction (MP4 -> MP3)",
            "Video to GIF conversion",
            "All major document, image, audio, video, and data formats",
        ],
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}


@app.get("/formats")
async def list_formats():
    """List all supported file formats."""
    return {
        "documents": sorted(DOCUMENT_FORMATS),
        "images": sorted(IMAGE_FORMATS),
        "audio": sorted(AUDIO_FORMATS),
        "video": sorted(VIDEO_FORMATS),
        "data": sorted(DATA_FORMATS),
        "archives": sorted(ARCHIVE_FORMATS),
    }


@app.get("/conversions")
async def list_conversions(source: Optional[str] = None):
    """List supported conversions, optionally filtered by source format."""
    return get_supported_conversions(source)


@app.post("/convert")
async def convert_file(
    file: UploadFile = File(...),
    target_format: str = Form(...),
    source_format: Optional[str] = Form(None),
    quality: Optional[int] = Form(85),
    bitrate: Optional[str] = Form("192k"),
):
    """
    Convert a file to the specified target format.

    - **file**: The file to convert
    - **target_format**: Target format (e.g., 'pdf', 'png', 'mp3', 'mp4')
    - **source_format**: Source format (auto-detected if not provided)
    - **quality**: Quality for image conversions (1-100)
    - **bitrate**: Bitrate for audio/video conversions (e.g., '192k')

    Supports:
    - Documents: EPUB, DOCX, DOC, ODT, PDF, HTML, TXT, RTF, MD
    - Images: PNG, JPG, WebP, GIF, BMP, TIFF, SVG, HEIC, AVIF, ICO
    - Audio: MP3, WAV, OGG, FLAC, AAC, M4A, WMA, OPUS, AIFF
    - Video: MP4, MKV, AVI, MOV, WMV, FLV, WebM (+ audio extraction)
    - Data: JSON, CSV, YAML, XML, TOML, XLSX, TSV
    """
    # Read file content
    content = await file.read()

    # Detect source format
    src_fmt = source_format or detect_format(file.filename or "", file.content_type)
    if not src_fmt:
        raise HTTPException(
            status_code=400,
            detail=f"Could not detect source format. Please specify source_format.",
        )

    # Normalize formats
    src_fmt = src_fmt.lower()
    target_format = target_format.lower()

    # Validate conversion
    if not can_convert(src_fmt, target_format):
        raise HTTPException(
            status_code=400,
            detail=f"Conversion from '{src_fmt}' to '{target_format}' is not supported.",
        )

    # Get category and convert
    category = get_category(src_fmt)

    try:
        if category == "document":
            result_bytes, output_name = convert_document(
                content, src_fmt, target_format, file.filename or "document"
            )
        elif category == "image":
            result_bytes, output_name = convert_image(
                content, src_fmt, target_format, file.filename or "image", quality=quality
            )
        elif category == "audio":
            result_bytes, output_name = convert_audio(
                content, src_fmt, target_format, file.filename or "audio", bitrate=bitrate
            )
        elif category == "video":
            result_bytes, output_name = convert_video(
                content, src_fmt, target_format, file.filename or "video", bitrate=bitrate
            )
        elif category == "data":
            result_bytes, output_name = convert_data(
                content, src_fmt, target_format, file.filename or "data"
            )
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unknown file category for format '{src_fmt}'",
            )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Conversion failed: {str(e)}",
        )

    # Determine content type
    content_type = _get_content_type(target_format)

    return Response(
        content=result_bytes,
        media_type=content_type,
        headers={
            "Content-Disposition": f'attachment; filename="{output_name}"',
            "X-Output-Filename": output_name,
        },
    )


def _get_content_type(fmt: str) -> str:
    """Get MIME content type for format."""
    content_types = {
        # Documents
        "pdf": "application/pdf",
        "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "doc": "application/msword",
        "odt": "application/vnd.oasis.opendocument.text",
        "html": "text/html",
        "txt": "text/plain",
        "md": "text/markdown",
        "rtf": "application/rtf",
        "epub": "application/epub+zip",
        "tex": "application/x-tex",
        "latex": "application/x-latex",
        # Images
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "webp": "image/webp",
        "gif": "image/gif",
        "svg": "image/svg+xml",
        "bmp": "image/bmp",
        "tiff": "image/tiff",
        "ico": "image/x-icon",
        "avif": "image/avif",
        "jxl": "image/jxl",
        "heic": "image/heic",
        # Audio
        "mp3": "audio/mpeg",
        "wav": "audio/wav",
        "ogg": "audio/ogg",
        "flac": "audio/flac",
        "aac": "audio/aac",
        "m4a": "audio/mp4",
        "wma": "audio/x-ms-wma",
        "opus": "audio/opus",
        "aiff": "audio/aiff",
        "ac3": "audio/ac3",
        # Video
        "mp4": "video/mp4",
        "mkv": "video/x-matroska",
        "avi": "video/x-msvideo",
        "mov": "video/quicktime",
        "wmv": "video/x-ms-wmv",
        "flv": "video/x-flv",
        "webm": "video/webm",
        "m4v": "video/x-m4v",
        "3gp": "video/3gpp",
        "mpeg": "video/mpeg",
        "mpg": "video/mpeg",
        "ogv": "video/ogg",
        "ts": "video/mp2t",
        # Data
        "json": "application/json",
        "csv": "text/csv",
        "yaml": "text/yaml",
        "yml": "text/yaml",
        "xml": "application/xml",
        "toml": "application/toml",
        "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "xls": "application/vnd.ms-excel",
        "tsv": "text/tab-separated-values",
        # Archives
        "zip": "application/zip",
        "tar": "application/x-tar",
        "gz": "application/gzip",
        "7z": "application/x-7z-compressed",
        "rar": "application/vnd.rar",
        "bz2": "application/x-bzip2",
        "xz": "application/x-xz",
    }
    return content_types.get(fmt, "application/octet-stream")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
