"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileType } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropzoneProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
}

const ACCEPTED_EXTENSIONS = [
  // Documents
  ".epub",
  ".docx",
  ".md",
  ".pdf",
  ".html",
  ".txt",
  ".rtf",
  // Images
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".heic",
  ".heif",
  ".svg",
  ".bmp",
  ".tiff",
  ".gif",
  ".ico",
  // Data
  ".json",
  ".csv",
  ".yaml",
  ".yml",
  ".xml",
  ".toml",
  // Audio
  ".mp3",
  ".wav",
  ".ogg",
  ".flac",
  ".aac",
  ".m4a",
  ".webm",
];

export function Dropzone({ onFilesAdded, disabled }: DropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFilesAdded(acceptedFiles);
      }
    },
    [onFilesAdded]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    disabled,
    multiple: true,
    accept: {
      // Documents
      "application/epub+zip": [".epub"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/markdown": [".md"],
      "text/x-markdown": [".md"],
      "application/pdf": [".pdf"],
      "text/html": [".html", ".htm"],
      "text/plain": [".txt"],
      "application/rtf": [".rtf"],
      "text/rtf": [".rtf"],
      // Images
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/webp": [".webp"],
      "image/heic": [".heic"],
      "image/heif": [".heif"],
      "image/svg+xml": [".svg"],
      "image/bmp": [".bmp"],
      "image/tiff": [".tiff", ".tif"],
      "image/gif": [".gif"],
      "image/x-icon": [".ico"],
      "image/vnd.microsoft.icon": [".ico"],
      // Data
      "application/json": [".json"],
      "text/csv": [".csv"],
      "text/yaml": [".yaml", ".yml"],
      "application/x-yaml": [".yaml", ".yml"],
      "text/xml": [".xml"],
      "application/xml": [".xml"],
      "application/toml": [".toml"],
      "text/toml": [".toml"],
      // Audio
      "audio/mpeg": [".mp3"],
      "audio/mp3": [".mp3"],
      "audio/wav": [".wav"],
      "audio/wave": [".wav"],
      "audio/x-wav": [".wav"],
      "audio/ogg": [".ogg"],
      "audio/flac": [".flac"],
      "audio/aac": [".aac"],
      "audio/mp4": [".m4a"],
      "audio/x-m4a": [".m4a"],
      "audio/webm": [".webm"],
    },
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative flex flex-col items-center justify-center w-full min-h-[280px] p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200",
        isDragActive && !isDragReject
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
        isDragReject && "border-destructive bg-destructive/5",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <input {...getInputProps()} />

      <div className="flex flex-col items-center gap-4 text-center">
        <div
          className={cn(
            "p-4 rounded-full transition-colors",
            isDragActive && !isDragReject
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground"
          )}
        >
          {isDragActive ? (
            <FileType className="w-10 h-10" />
          ) : (
            <Upload className="w-10 h-10" />
          )}
        </div>

        <div className="space-y-2">
          <p className="text-lg font-medium">
            {isDragActive
              ? isDragReject
                ? "This file type is not supported"
                : "Drop files here..."
              : "Drop files here or click to browse"}
          </p>
          <p className="text-sm text-muted-foreground max-w-md">
            Supports Documents (EPUB, DOCX, PDF, RTF), Images (PNG, JPG, WebP, GIF, SVG),
            Audio (MP3, WAV, FLAC, OGG), and Data files (JSON, CSV, YAML, XML, TOML)
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mt-2">
          {["Documents", "Images", "Audio", "Data"].map((category) => (
            <span
              key={category}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded-full",
                category === "Documents" && "bg-blue-500/10 text-blue-600 dark:text-blue-400",
                category === "Images" && "bg-green-500/10 text-green-600 dark:text-green-400",
                category === "Audio" && "bg-orange-500/10 text-orange-600 dark:text-orange-400",
                category === "Data" && "bg-purple-500/10 text-purple-600 dark:text-purple-400"
              )}
            >
              {category}
            </span>
          ))}
        </div>
      </div>

      <div className="absolute bottom-3 left-0 right-0 flex justify-center">
        <span className="text-xs text-muted-foreground/60 flex items-center gap-1">
          <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          All processing happens locally - your files never leave your device
        </span>
      </div>
    </div>
  );
}
