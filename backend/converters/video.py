"""Video conversion using FFmpeg subprocess."""

import subprocess
import tempfile
import os
from pathlib import Path
from typing import Tuple, Optional

VIDEO_FORMATS = {"mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "3gp", "mpeg", "mpg", "ogv", "ts", "vob"}
AUDIO_OUTPUT_FORMATS = {"mp3", "wav", "ogg", "flac", "aac", "m4a", "opus", "ac3"}


def get_ffmpeg_args(
    input_path: str,
    output_path: str,
    source_format: str,
    target_format: str,
    bitrate: str = "192k"
) -> list[str]:
    """Get FFmpeg arguments for conversion."""

    is_audio_output = target_format in AUDIO_OUTPUT_FORMATS
    is_gif_output = target_format == "gif"

    base_args = ["ffmpeg", "-y", "-i", input_path]

    if is_audio_output:
        # Extract audio from video
        audio_codec_map = {
            "mp3": ["-acodec", "libmp3lame", "-ab", bitrate],
            "wav": ["-acodec", "pcm_s16le"],
            "ogg": ["-acodec", "libvorbis", "-ab", bitrate],
            "flac": ["-acodec", "flac"],
            "aac": ["-acodec", "aac", "-ab", bitrate],
            "m4a": ["-acodec", "aac", "-ab", bitrate],
            "opus": ["-acodec", "libopus", "-ab", "128k"],
            "ac3": ["-acodec", "ac3", "-ab", bitrate],
        }
        return base_args + ["-vn"] + audio_codec_map.get(target_format, []) + [output_path]

    if is_gif_output:
        # Convert video to animated GIF (first 10 seconds, 10fps, 480px width)
        return base_args + [
            "-t", "10",
            "-vf", "fps=10,scale=480:-1:flags=lanczos",
            "-loop", "0",
            output_path
        ]

    # Video to video conversion
    video_codec_map = {
        "mp4": ["-c:v", "libx264", "-c:a", "aac", "-movflags", "+faststart"],
        "mkv": ["-c:v", "libx264", "-c:a", "aac"],
        "avi": ["-c:v", "mpeg4", "-c:a", "mp3"],
        "mov": ["-c:v", "libx264", "-c:a", "aac", "-movflags", "+faststart"],
        "webm": ["-c:v", "libvpx-vp9", "-c:a", "libopus", "-b:v", "1M"],
        "flv": ["-c:v", "flv", "-c:a", "mp3"],
        "wmv": ["-c:v", "wmv2", "-c:a", "wmav2"],
        "m4v": ["-c:v", "libx264", "-c:a", "aac"],
        "3gp": ["-c:v", "h263", "-c:a", "aac", "-s", "352x288"],
        "mpeg": ["-c:v", "mpeg2video", "-c:a", "mp2"],
        "mpg": ["-c:v", "mpeg1video", "-c:a", "mp2"],
        "ogv": ["-c:v", "libtheora", "-c:a", "libvorbis"],
        "ts": ["-c:v", "mpeg2video", "-c:a", "mp2", "-f", "mpegts"],
        "vob": ["-c:v", "mpeg2video", "-c:a", "ac3"],
    }

    return base_args + video_codec_map.get(target_format, ["-c", "copy"]) + [output_path]


def convert_video(
    content: bytes,
    source_format: str,
    target_format: str,
    filename: str,
    bitrate: str = "192k"
) -> Tuple[bytes, str]:
    """
    Convert video file using FFmpeg.

    Args:
        content: Input file bytes
        source_format: Source format (e.g., 'mp4', 'mkv')
        target_format: Target format (e.g., 'mp3', 'webm', 'gif')
        filename: Original filename
        bitrate: Audio bitrate for audio extraction

    Returns:
        Tuple of (output bytes, output filename)
    """
    source_format = source_format.lower()
    target_format = target_format.lower()

    # Create temp files
    with tempfile.TemporaryDirectory() as temp_dir:
        input_path = os.path.join(temp_dir, f"input.{source_format}")
        output_path = os.path.join(temp_dir, f"output.{target_format}")

        # Write input file
        with open(input_path, "wb") as f:
            f.write(content)

        # Get FFmpeg command
        args = get_ffmpeg_args(input_path, output_path, source_format, target_format, bitrate)

        # Run FFmpeg
        try:
            result = subprocess.run(
                args,
                capture_output=True,
                timeout=300,  # 5 minute timeout
            )

            if result.returncode != 0:
                error_msg = result.stderr.decode("utf-8", errors="replace")
                raise RuntimeError(f"FFmpeg failed: {error_msg}")

            # Read output file
            with open(output_path, "rb") as f:
                output_bytes = f.read()

            # Generate output filename
            base_name = Path(filename).stem
            output_filename = f"{base_name}.{target_format}"

            return output_bytes, output_filename

        except subprocess.TimeoutExpired:
            raise RuntimeError("Video conversion timed out (5 minute limit)")
        except FileNotFoundError:
            raise RuntimeError("FFmpeg not found. Please install FFmpeg.")


def can_convert_video(source: str, target: str) -> bool:
    """Check if video conversion is supported."""
    source = source.lower()
    target = target.lower()

    if source not in VIDEO_FORMATS:
        return False

    valid_targets = VIDEO_FORMATS | AUDIO_OUTPUT_FORMATS | {"gif"}
    return target in valid_targets and source != target


def get_video_conversions() -> dict:
    """Get all supported video conversions."""
    conversions = {}
    for source in VIDEO_FORMATS:
        targets = []
        for target in VIDEO_FORMATS | AUDIO_OUTPUT_FORMATS | {"gif"}:
            if source != target:
                targets.append(target)
        conversions[source] = sorted(targets)
    return conversions
