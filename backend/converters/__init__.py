"""AllConv - Universal File Converter"""

from .documents import convert_document
from .images import convert_image
from .audio import convert_audio
from .video import convert_video
from .data import convert_data
from .utils import detect_format, get_supported_conversions

__all__ = [
    "convert_document",
    "convert_image",
    "convert_audio",
    "convert_video",
    "convert_data",
    "detect_format",
    "get_supported_conversions",
]
