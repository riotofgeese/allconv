"""Audio conversion functions."""

import io
import subprocess
import tempfile
from pathlib import Path
from typing import Optional


def convert_audio(
    content: bytes,
    source_format: str,
    target_format: str,
    filename: str = "audio",
    bitrate: str = "192k",
    sample_rate: Optional[int] = None
) -> tuple[bytes, str]:
    """
    Convert audio from one format to another using ffmpeg.

    Returns: (converted_bytes, output_filename)
    """
    source = source_format.lower()
    target = target_format.lower()
    base_name = Path(filename).stem

    # Check if ffmpeg is available
    if not _check_ffmpeg():
        raise RuntimeError("ffmpeg not found. Please install ffmpeg.")

    # Create temp files for conversion
    with tempfile.NamedTemporaryFile(suffix=f".{source}", delete=False) as src_file:
        src_file.write(content)
        src_path = src_file.name

    dst_path = src_path.replace(f".{source}", f".{target}")

    try:
        # Build ffmpeg command
        cmd = ["ffmpeg", "-y", "-i", src_path]

        # Add codec options based on target format
        cmd.extend(_get_codec_options(target, bitrate, sample_rate))

        cmd.append(dst_path)

        # Run conversion
        result = subprocess.run(
            cmd,
            capture_output=True,
            timeout=300  # 5 minute timeout
        )

        if result.returncode != 0:
            error_msg = result.stderr.decode("utf-8", errors="ignore")
            raise RuntimeError(f"ffmpeg conversion failed: {error_msg}")

        # Read output
        with open(dst_path, "rb") as f:
            output_bytes = f.read()

        return output_bytes, f"{base_name}.{target}"

    finally:
        # Cleanup temp files
        Path(src_path).unlink(missing_ok=True)
        Path(dst_path).unlink(missing_ok=True)


def _check_ffmpeg() -> bool:
    """Check if ffmpeg is available."""
    try:
        result = subprocess.run(
            ["ffmpeg", "-version"],
            capture_output=True,
            timeout=5
        )
        return result.returncode == 0
    except (subprocess.TimeoutExpired, FileNotFoundError):
        return False


def _get_codec_options(target: str, bitrate: str, sample_rate: Optional[int]) -> list[str]:
    """Get ffmpeg codec options for target format."""
    options = []

    if target == "mp3":
        options.extend(["-c:a", "libmp3lame", "-b:a", bitrate])
    elif target == "wav":
        options.extend(["-c:a", "pcm_s16le"])
    elif target == "ogg":
        options.extend(["-c:a", "libvorbis", "-b:a", bitrate])
    elif target == "flac":
        options.extend(["-c:a", "flac"])
    elif target == "aac":
        options.extend(["-c:a", "aac", "-b:a", bitrate])
    elif target == "m4a":
        options.extend(["-c:a", "aac", "-b:a", bitrate])
    elif target == "webm":
        options.extend(["-c:a", "libopus", "-b:a", bitrate])

    if sample_rate:
        options.extend(["-ar", str(sample_rate)])

    return options


def get_audio_info(content: bytes, source_format: str) -> dict:
    """Get audio file information using ffprobe."""
    with tempfile.NamedTemporaryFile(suffix=f".{source_format}", delete=False) as f:
        f.write(content)
        filepath = f.name

    try:
        result = subprocess.run(
            [
                "ffprobe", "-v", "quiet",
                "-print_format", "json",
                "-show_format", "-show_streams",
                filepath
            ],
            capture_output=True,
            timeout=30
        )

        if result.returncode == 0:
            import json
            return json.loads(result.stdout.decode("utf-8"))
        return {}

    except (subprocess.TimeoutExpired, FileNotFoundError):
        return {}

    finally:
        Path(filepath).unlink(missing_ok=True)
