/**
 * Video converter using FFmpeg.wasm for client-side video processing.
 * Supports video-to-video, video-to-audio, and video-to-gif conversions.
 */

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

export type VideoFormat = "mp4" | "mkv" | "avi" | "mov" | "wmv" | "flv" | "webm" | "m4v" | "3gp" | "mpeg" | "mpg" | "ogv" | "ts" | "vob";
export type AudioOutputFormat = "mp3" | "wav" | "ogg" | "flac" | "aac" | "m4a" | "opus";
export type VideoOutputFormat = VideoFormat | AudioOutputFormat | "gif";

let ffmpeg: FFmpeg | null = null;
let ffmpegLoaded = false;
let loadingPromise: Promise<void> | null = null;

const FFMPEG_CORE_URL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";

async function loadFFmpeg(onProgress?: (progress: number) => void): Promise<FFmpeg> {
  if (ffmpeg && ffmpegLoaded) {
    return ffmpeg;
  }

  if (loadingPromise) {
    await loadingPromise;
    return ffmpeg!;
  }

  loadingPromise = (async () => {
    ffmpeg = new FFmpeg();

    ffmpeg.on("log", ({ message }) => {
      console.log("[FFmpeg]", message);
    });

    ffmpeg.on("progress", ({ progress }) => {
      if (onProgress) {
        onProgress(Math.round(progress * 100));
      }
    });

    // Load FFmpeg core - use single-threaded version for better compatibility
    const baseURL = FFMPEG_CORE_URL;
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
    });

    ffmpegLoaded = true;
  })();

  await loadingPromise;
  return ffmpeg!;
}

function getOutputExtension(format: VideoOutputFormat): string {
  const extensionMap: Record<string, string> = {
    mp4: "mp4",
    mkv: "mkv",
    avi: "avi",
    mov: "mov",
    wmv: "wmv",
    flv: "flv",
    webm: "webm",
    m4v: "m4v",
    "3gp": "3gp",
    mpeg: "mpeg",
    mpg: "mpg",
    ogv: "ogv",
    ts: "ts",
    vob: "vob",
    gif: "gif",
    mp3: "mp3",
    wav: "wav",
    ogg: "ogg",
    flac: "flac",
    aac: "aac",
    m4a: "m4a",
    opus: "opus",
  };
  return extensionMap[format] || format;
}

function getFFmpegArgs(
  inputFile: string,
  outputFile: string,
  sourceFormat: VideoFormat,
  targetFormat: VideoOutputFormat
): string[] {
  const isAudioOutput = ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus"].includes(targetFormat);
  const isGifOutput = targetFormat === "gif";

  if (isAudioOutput) {
    // Extract audio from video
    const audioCodecMap: Record<string, string[]> = {
      mp3: ["-acodec", "libmp3lame", "-ab", "192k"],
      wav: ["-acodec", "pcm_s16le"],
      ogg: ["-acodec", "libvorbis", "-ab", "192k"],
      flac: ["-acodec", "flac"],
      aac: ["-acodec", "aac", "-ab", "192k"],
      m4a: ["-acodec", "aac", "-ab", "192k"],
      opus: ["-acodec", "libopus", "-ab", "128k"],
    };
    return [
      "-i", inputFile,
      "-vn", // No video
      ...(audioCodecMap[targetFormat] || []),
      outputFile,
    ];
  }

  if (isGifOutput) {
    // Convert video to animated GIF (limited to first 10 seconds, 10fps, 480px width)
    return [
      "-i", inputFile,
      "-t", "10",
      "-vf", "fps=10,scale=480:-1:flags=lanczos",
      "-loop", "0",
      outputFile,
    ];
  }

  // Video to video conversion
  const videoCodecMap: Record<string, string[]> = {
    mp4: ["-c:v", "libx264", "-c:a", "aac", "-movflags", "+faststart"],
    mkv: ["-c:v", "libx264", "-c:a", "aac"],
    avi: ["-c:v", "mpeg4", "-c:a", "mp3"],
    mov: ["-c:v", "libx264", "-c:a", "aac", "-movflags", "+faststart"],
    webm: ["-c:v", "libvpx-vp9", "-c:a", "libopus", "-b:v", "1M"],
    flv: ["-c:v", "flv", "-c:a", "mp3"],
    wmv: ["-c:v", "wmv2", "-c:a", "wmav2"],
    m4v: ["-c:v", "libx264", "-c:a", "aac"],
    "3gp": ["-c:v", "h263", "-c:a", "aac", "-s", "352x288"],
    mpeg: ["-c:v", "mpeg2video", "-c:a", "mp2"],
    mpg: ["-c:v", "mpeg1video", "-c:a", "mp2"],
    ogv: ["-c:v", "libtheora", "-c:a", "libvorbis"],
    ts: ["-c:v", "mpeg2video", "-c:a", "mp2", "-f", "mpegts"],
    vob: ["-c:v", "mpeg2video", "-c:a", "ac3"],
  };

  return [
    "-i", inputFile,
    ...(videoCodecMap[targetFormat] || ["-c", "copy"]),
    outputFile,
  ];
}

function getMimeType(format: VideoOutputFormat): string {
  const mimeTypes: Record<string, string> = {
    mp4: "video/mp4",
    mkv: "video/x-matroska",
    avi: "video/x-msvideo",
    mov: "video/quicktime",
    wmv: "video/x-ms-wmv",
    flv: "video/x-flv",
    webm: "video/webm",
    m4v: "video/x-m4v",
    "3gp": "video/3gpp",
    mpeg: "video/mpeg",
    mpg: "video/mpeg",
    ogv: "video/ogg",
    ts: "video/mp2t",
    vob: "video/dvd",
    gif: "image/gif",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    ogg: "audio/ogg",
    flac: "audio/flac",
    aac: "audio/aac",
    m4a: "audio/mp4",
    opus: "audio/opus",
  };
  return mimeTypes[format] || "application/octet-stream";
}

export async function convertVideo(
  file: File,
  sourceFormat: VideoFormat,
  targetFormat: VideoOutputFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  try {
    onProgress?.(5);
    const ff = await loadFFmpeg(onProgress);
    onProgress?.(15);

    const inputFileName = `input.${sourceFormat}`;
    const outputExtension = getOutputExtension(targetFormat);
    const outputFileName = `output.${outputExtension}`;

    // Write input file to FFmpeg virtual filesystem
    const fileData = await fetchFile(file);
    await ff.writeFile(inputFileName, fileData);
    onProgress?.(25);

    // Get FFmpeg arguments
    const args = getFFmpegArgs(inputFileName, outputFileName, sourceFormat, targetFormat);

    // Run FFmpeg
    await ff.exec(args);
    onProgress?.(90);

    // Read output file
    const outputData = await ff.readFile(outputFileName);
    onProgress?.(95);

    // Clean up
    await ff.deleteFile(inputFileName);
    await ff.deleteFile(outputFileName);

    // Create blob - copy data to ensure proper ArrayBuffer type
    const blobData = typeof outputData === 'string'
      ? new TextEncoder().encode(outputData)
      : Uint8Array.from(outputData);
    const blob = new Blob([blobData], { type: getMimeType(targetFormat) });
    onProgress?.(100);

    return blob;
  } catch (error) {
    console.error("Video conversion failed:", error);
    throw new Error(`Failed to convert video: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export function isVideoFormat(format: string): format is VideoFormat {
  const videoFormats = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "3gp", "mpeg", "mpg", "ogv", "ts", "vob"];
  return videoFormats.includes(format.toLowerCase());
}

export function canConvertVideo(source: string, target: string): boolean {
  if (!isVideoFormat(source)) return false;

  const validTargets = [
    "mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "3gp", "mpeg", "mpg", "ogv", "ts", "vob",
    "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a", "opus"
  ];
  return validTargets.includes(target.toLowerCase());
}
