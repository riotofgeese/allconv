# AllConv - Universal File Converter

Privacy-first universal file converter with client-side processing and optional server-side API.

**Live Demo**: [https://crogers2287.github.io/allconv/](https://crogers2287.github.io/allconv/)

## Features

- **Privacy-First**: Client-side conversions in your browser - files never leave your device
- **Server API**: Optional FastAPI backend for server-side processing
- **MCP Integration**: Claude can convert files directly via MCP server
- **28+ Formats**: Documents, images, audio, and data formats

## Supported Formats

| Category | Formats |
|----------|---------|
| Documents | EPUB, DOCX, PDF, MD, HTML, TXT, RTF |
| Images | PNG, JPG, WebP, GIF, BMP, TIFF, SVG, HEIC, ICO |
| Audio | MP3, WAV, OGG, FLAC, AAC, M4A, WebM |
| Data | JSON, CSV, YAML, XML, TOML |

## Quick Start

### Option 1: Use the Web App
Visit [https://crogers2287.github.io/allconv/](https://crogers2287.github.io/allconv/)

### Option 2: Run Backend with Docker
```bash
docker run -d -p 8080:8080 --name allconv ghcr.io/crogers2287/allconv:latest
```

Or build locally:
```bash
git clone https://github.com/crogers2287/allconv.git
cd allconv
docker-compose up -d
```

API available at `http://localhost:8080`

### Option 3: Run Frontend Locally
```bash
git clone https://github.com/crogers2287/allconv.git
cd allconv
npm install
npm run dev
```

## API Usage

### Convert a file
```bash
curl -X POST "http://localhost:8080/convert" \
  -F "file=@document.pdf" \
  -F "target_format=txt" \
  --output document.txt
```

### List supported formats
```bash
curl http://localhost:8080/formats
```

### List conversions for a format
```bash
curl "http://localhost:8080/conversions?source=pdf"
```

## MCP Server for Claude

Add to your Claude Desktop config:

**Linux**: `~/.config/Claude/claude_desktop_config.json`
**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "allconv": {
      "command": "python",
      "args": ["/path/to/allconv/backend/mcp_server.py"]
    }
  }
}
```

### MCP Tools

| Tool | Description |
|------|-------------|
| `convert_file` | Convert a file (base64 input/output) |
| `list_formats` | List all supported formats |
| `list_conversions` | List conversions for a format |
| `can_convert` | Check if conversion is supported |

## Project Structure

```
allconv/
├── src/                    # Next.js frontend
│   ├── app/               # App router pages
│   ├── components/        # React components
│   └── lib/converters/    # Client-side converters
├── backend/               # Python backend
│   ├── main.py           # FastAPI server
│   ├── mcp_server.py     # MCP server for Claude
│   └── converters/       # Server-side converters
├── Dockerfile            # Container build
└── docker-compose.yml    # Easy deployment
```

## Development

### Frontend
```bash
npm install
npm run dev
```

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8080
```

## License

MIT
