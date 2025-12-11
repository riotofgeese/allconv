# AllConv Backend

FastAPI backend and MCP server for the AllConv universal file converter.

## Quick Start with Docker (Recommended)

**One-line install:**
```bash
docker run -d -p 8080:8080 --name allconv ghcr.io/crogers2287/allconv:latest
```

Or build locally:
```bash
git clone https://github.com/crogers2287/allconv.git
cd allconv
docker-compose up -d
```

The API will be available at `http://localhost:8080`

## Manual Installation

```bash
cd backend
pip install -r requirements.txt
```

### System Dependencies

**FFmpeg** (required for audio conversions):
```bash
# Ubuntu/Debian
sudo apt install ffmpeg

# macOS
brew install ffmpeg

# Windows
# Download from https://ffmpeg.org/download.html
```

## Running the FastAPI Server

```bash
cd backend
uvicorn main:app --reload --port 8080
```

The API will be available at `http://localhost:8080`

### API Endpoints

- `GET /` - API info
- `GET /health` - Health check
- `GET /formats` - List supported formats
- `GET /conversions` - List supported conversions
- `POST /convert` - Convert a file

### Example: Convert a file

```bash
curl -X POST "http://localhost:8080/convert" \
  -F "file=@document.pdf" \
  -F "target_format=txt" \
  --output document.txt
```

## MCP Server for Claude Integration

The MCP server allows Claude to convert files directly.

### Setup with Claude Desktop

1. Add to your Claude Desktop config (`~/.config/Claude/claude_desktop_config.json` on Linux, `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "allconv": {
      "command": "python",
      "args": ["/absolute/path/to/allconv/backend/mcp_server.py"]
    }
  }
}
```

2. Restart Claude Desktop

### Available MCP Tools

#### `convert_file`
Convert a file from one format to another.

**Parameters:**
- `content_base64` (required): Base64-encoded file content
- `target_format` (required): Target format (e.g., 'txt', 'png', 'mp3')
- `source_format`: Source format (auto-detected from filename if not provided)
- `filename`: Original filename for format detection and output naming
- `quality`: Image quality 1-100 (default: 85)
- `bitrate`: Audio bitrate (default: '192k')

**Example:**
```
Convert this PDF to text: [base64 content]
```

#### `list_formats`
List all supported file formats by category.

#### `list_conversions`
List supported conversions, optionally filtered by source format.

**Parameters:**
- `source_format`: Optional filter (e.g., 'pdf' to see what PDF can convert to)

#### `can_convert`
Check if a specific conversion is supported.

**Parameters:**
- `source_format`: Source format
- `target_format`: Target format

## Supported Formats

### Documents
- EPUB, DOCX, PDF, MD, HTML, TXT, RTF

### Images
- PNG, JPG, JPEG, WebP, GIF, BMP, TIFF, SVG, HEIC, ICO

### Audio
- MP3, WAV, OGG, FLAC, AAC, M4A, WebM

### Data
- JSON, CSV, YAML, YML, XML, TOML

## Development

```bash
# Install in development mode
pip install -r requirements.txt

# Run with auto-reload
uvicorn main:app --reload

# Run MCP server directly (for testing)
python mcp_server.py
```
