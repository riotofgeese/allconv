"""AllConv MCP Server - File conversion tools for Claude integration."""

import asyncio
import base64
import json
import sys
from typing import Any, Optional

from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import (
    Tool,
    TextContent,
    CallToolResult,
)

from converters import (
    convert_document,
    convert_image,
    convert_audio,
    convert_data,
    detect_format,
    get_supported_conversions,
)
from converters.utils import (
    DOCUMENT_FORMATS,
    IMAGE_FORMATS,
    AUDIO_FORMATS,
    DATA_FORMATS,
    can_convert,
    get_category,
)

# Create the MCP server
server = Server("allconv")


@server.list_tools()
async def list_tools() -> list[Tool]:
    """List available conversion tools."""
    return [
        Tool(
            name="convert_file",
            description="""Convert a file from one format to another.

Supported conversions:
- Documents: EPUB, DOCX, PDF, MD, HTML, TXT, RTF ↔ various formats
- Images: PNG, JPG, JPEG, WebP, GIF, BMP, TIFF, SVG, HEIC, ICO ↔ various formats
- Audio: MP3, WAV, OGG, FLAC, AAC, M4A, WebM ↔ various formats
- Data: JSON, CSV, YAML, YML, XML, TOML ↔ various formats

The file content should be provided as base64-encoded string.
Returns the converted file as base64-encoded string.""",
            inputSchema={
                "type": "object",
                "properties": {
                    "content_base64": {
                        "type": "string",
                        "description": "Base64-encoded file content to convert",
                    },
                    "source_format": {
                        "type": "string",
                        "description": "Source format (e.g., 'pdf', 'png', 'mp3', 'json'). Auto-detected from filename if not provided.",
                    },
                    "target_format": {
                        "type": "string",
                        "description": "Target format to convert to (e.g., 'txt', 'jpg', 'wav', 'csv')",
                    },
                    "filename": {
                        "type": "string",
                        "description": "Original filename (used for format detection and output naming)",
                    },
                    "quality": {
                        "type": "integer",
                        "description": "Quality for image conversions (1-100, default: 85)",
                        "default": 85,
                    },
                    "bitrate": {
                        "type": "string",
                        "description": "Bitrate for audio conversions (e.g., '192k', default: '192k')",
                        "default": "192k",
                    },
                },
                "required": ["content_base64", "target_format"],
            },
        ),
        Tool(
            name="list_formats",
            description="List all supported file formats organized by category (documents, images, audio, data).",
            inputSchema={
                "type": "object",
                "properties": {},
            },
        ),
        Tool(
            name="list_conversions",
            description="List all supported conversions, optionally filtered by source format.",
            inputSchema={
                "type": "object",
                "properties": {
                    "source_format": {
                        "type": "string",
                        "description": "Optional source format to filter conversions (e.g., 'pdf' to see what PDF can convert to)",
                    },
                },
            },
        ),
        Tool(
            name="can_convert",
            description="Check if a specific conversion is supported.",
            inputSchema={
                "type": "object",
                "properties": {
                    "source_format": {
                        "type": "string",
                        "description": "Source format (e.g., 'pdf')",
                    },
                    "target_format": {
                        "type": "string",
                        "description": "Target format (e.g., 'txt')",
                    },
                },
                "required": ["source_format", "target_format"],
            },
        ),
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict[str, Any]) -> CallToolResult:
    """Handle tool calls."""
    try:
        if name == "convert_file":
            return await handle_convert_file(arguments)
        elif name == "list_formats":
            return handle_list_formats()
        elif name == "list_conversions":
            return handle_list_conversions(arguments.get("source_format"))
        elif name == "can_convert":
            return handle_can_convert(
                arguments["source_format"], arguments["target_format"]
            )
        else:
            return CallToolResult(
                content=[TextContent(type="text", text=f"Unknown tool: {name}")]
            )
    except Exception as e:
        return CallToolResult(
            content=[TextContent(type="text", text=f"Error: {str(e)}")]
        )


async def handle_convert_file(arguments: dict[str, Any]) -> CallToolResult:
    """Handle file conversion."""
    content_base64 = arguments.get("content_base64", "")
    target_format = arguments.get("target_format", "").lower()
    source_format = arguments.get("source_format", "").lower() if arguments.get("source_format") else None
    filename = arguments.get("filename", "file")
    quality = arguments.get("quality", 85)
    bitrate = arguments.get("bitrate", "192k")

    if not content_base64:
        return CallToolResult(
            content=[TextContent(type="text", text="Error: content_base64 is required")]
        )

    if not target_format:
        return CallToolResult(
            content=[TextContent(type="text", text="Error: target_format is required")]
        )

    # Decode base64 content
    try:
        content = base64.b64decode(content_base64)
    except Exception as e:
        return CallToolResult(
            content=[TextContent(type="text", text=f"Error decoding base64: {str(e)}")]
        )

    # Detect source format if not provided
    if not source_format:
        source_format = detect_format(filename, None)
        if not source_format:
            return CallToolResult(
                content=[
                    TextContent(
                        type="text",
                        text="Could not detect source format. Please specify source_format.",
                    )
                ]
            )

    # Check if conversion is supported
    if not can_convert(source_format, target_format):
        return CallToolResult(
            content=[
                TextContent(
                    type="text",
                    text=f"Conversion from '{source_format}' to '{target_format}' is not supported.",
                )
            ]
        )

    # Get category and convert
    category = get_category(source_format)

    try:
        if category == "document":
            result_bytes, output_name = convert_document(
                content, source_format, target_format, filename
            )
        elif category == "image":
            result_bytes, output_name = convert_image(
                content, source_format, target_format, filename, quality=quality
            )
        elif category == "audio":
            result_bytes, output_name = convert_audio(
                content, source_format, target_format, filename, bitrate=bitrate
            )
        elif category == "data":
            result_bytes, output_name = convert_data(
                content, source_format, target_format, filename
            )
        else:
            return CallToolResult(
                content=[
                    TextContent(
                        type="text",
                        text=f"Unknown file category for format '{source_format}'",
                    )
                ]
            )

        # Encode result as base64
        result_base64 = base64.b64encode(result_bytes).decode("utf-8")

        return CallToolResult(
            content=[
                TextContent(
                    type="text",
                    text=json.dumps(
                        {
                            "success": True,
                            "output_filename": output_name,
                            "content_base64": result_base64,
                            "size_bytes": len(result_bytes),
                        },
                        indent=2,
                    ),
                )
            ]
        )

    except Exception as e:
        return CallToolResult(
            content=[TextContent(type="text", text=f"Conversion failed: {str(e)}")]
        )


def handle_list_formats() -> CallToolResult:
    """List all supported formats."""
    formats = {
        "documents": sorted(DOCUMENT_FORMATS),
        "images": sorted(IMAGE_FORMATS),
        "audio": sorted(AUDIO_FORMATS),
        "data": sorted(DATA_FORMATS),
    }
    return CallToolResult(
        content=[TextContent(type="text", text=json.dumps(formats, indent=2))]
    )


def handle_list_conversions(source_format: Optional[str]) -> CallToolResult:
    """List supported conversions."""
    conversions = get_supported_conversions(source_format)
    return CallToolResult(
        content=[TextContent(type="text", text=json.dumps(conversions, indent=2))]
    )


def handle_can_convert(source: str, target: str) -> CallToolResult:
    """Check if conversion is supported."""
    supported = can_convert(source.lower(), target.lower())
    return CallToolResult(
        content=[
            TextContent(
                type="text",
                text=json.dumps(
                    {
                        "source": source,
                        "target": target,
                        "supported": supported,
                    },
                    indent=2,
                ),
            )
        ]
    )


async def main():
    """Run the MCP server."""
    async with stdio_server() as (read_stream, write_stream):
        await server.run(read_stream, write_stream, server.create_initialization_options())


if __name__ == "__main__":
    asyncio.run(main())
