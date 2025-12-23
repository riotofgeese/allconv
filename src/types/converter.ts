export type FileCategory = "document" | "image" | "data" | "audio" | "video" | "archive";

// Document formats
export type DocumentFormat =
  | "epub" | "docx" | "doc" | "odt" | "md" | "pdf" | "html" | "txt" | "rtf"
  | "tex" | "latex" | "pages";

// Image formats
export type ImageFormat =
  | "png" | "jpg" | "jpeg" | "webp" | "heic" | "heif" | "svg" | "bmp" | "tiff"
  | "avif" | "gif" | "ico" | "jxl" | "raw" | "psd";

// Data formats
export type DataFormat =
  | "json" | "csv" | "yaml" | "yml" | "xml" | "toml" | "ini" | "ndjson" | "jsonl"
  | "xlsx" | "xls" | "tsv" | "parquet";

// Audio formats
export type AudioFormat =
  | "mp3" | "wav" | "ogg" | "flac" | "aac" | "m4a" | "wma" | "opus" | "aiff"
  | "alac" | "ape" | "ac3" | "amr";

// Video formats
export type VideoFormat =
  | "mp4" | "mkv" | "avi" | "mov" | "wmv" | "flv" | "webm" | "m4v" | "3gp"
  | "mpeg" | "mpg" | "ogv" | "ts" | "vob";

// Archive formats
export type ArchiveFormat = "zip" | "tar" | "gz" | "7z" | "rar" | "bz2" | "xz";

export type SupportedFormat = DocumentFormat | ImageFormat | DataFormat | AudioFormat | VideoFormat | ArchiveFormat;

export interface ConversionFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: SupportedFormat;
  category: FileCategory;
  status: "pending" | "converting" | "completed" | "error";
  progress: number;
  targetFormat?: SupportedFormat;
  result?: Blob;
  error?: string;
}

export interface ConversionOption {
  from: SupportedFormat;
  to: SupportedFormat[];
}

// Document conversions - expanded
export const DOCUMENT_CONVERSIONS: ConversionOption[] = [
  { from: "epub", to: ["md", "pdf", "html", "txt", "docx"] },
  { from: "docx", to: ["md", "pdf", "html", "txt", "odt", "rtf", "epub"] },
  { from: "doc", to: ["docx", "pdf", "html", "txt", "odt", "rtf"] },
  { from: "odt", to: ["docx", "pdf", "html", "txt", "md", "rtf"] },
  { from: "md", to: ["pdf", "html", "txt", "docx", "epub", "rtf"] },
  { from: "pdf", to: ["txt", "html", "md", "png", "jpg", "docx"] },
  { from: "html", to: ["md", "pdf", "txt", "docx", "epub"] },
  { from: "txt", to: ["pdf", "md", "html", "docx", "rtf"] },
  { from: "rtf", to: ["txt", "html", "pdf", "docx", "md"] },
  { from: "tex", to: ["pdf", "html", "docx"] },
  { from: "latex", to: ["pdf", "html", "docx"] },
  { from: "pages", to: ["pdf", "docx", "html"] },
];

// Image conversions - expanded with more cross-format
export const IMAGE_CONVERSIONS: ConversionOption[] = [
  { from: "png", to: ["jpg", "webp", "pdf", "bmp", "tiff", "gif", "ico", "avif", "jxl"] },
  { from: "jpg", to: ["png", "webp", "pdf", "bmp", "tiff", "gif", "ico", "avif", "jxl"] },
  { from: "jpeg", to: ["png", "webp", "pdf", "bmp", "tiff", "gif", "ico", "avif", "jxl"] },
  { from: "webp", to: ["png", "jpg", "pdf", "bmp", "tiff", "gif", "ico", "avif", "jxl"] },
  { from: "heic", to: ["png", "jpg", "webp", "pdf", "gif", "avif", "jxl"] },
  { from: "heif", to: ["png", "jpg", "webp", "pdf", "gif", "avif", "jxl"] },
  { from: "svg", to: ["png", "jpg", "webp", "pdf", "gif", "ico", "avif"] },
  { from: "bmp", to: ["png", "jpg", "webp", "pdf", "tiff", "gif", "ico", "avif"] },
  { from: "tiff", to: ["png", "jpg", "webp", "pdf", "bmp", "gif", "ico", "avif"] },
  { from: "avif", to: ["png", "jpg", "webp", "gif", "bmp", "tiff", "jxl"] },
  { from: "gif", to: ["png", "jpg", "webp", "pdf", "ico", "mp4", "webm"] },
  { from: "ico", to: ["png", "jpg", "webp", "gif", "bmp"] },
  { from: "jxl", to: ["png", "jpg", "webp", "avif", "gif", "bmp", "tiff"] },
  { from: "raw", to: ["png", "jpg", "webp", "tiff"] },
  { from: "psd", to: ["png", "jpg", "webp", "pdf", "tiff"] },
];

// Data conversions - expanded
export const DATA_CONVERSIONS: ConversionOption[] = [
  { from: "json", to: ["csv", "yaml", "xml", "toml", "xlsx", "tsv", "ndjson"] },
  { from: "csv", to: ["json", "yaml", "xml", "xlsx", "tsv", "parquet"] },
  { from: "yaml", to: ["json", "csv", "xml", "toml", "xlsx"] },
  { from: "yml", to: ["json", "csv", "xml", "toml", "xlsx"] },
  { from: "xml", to: ["json", "csv", "yaml", "xlsx"] },
  { from: "toml", to: ["json", "yaml", "xml"] },
  { from: "ini", to: ["json", "yaml", "toml"] },
  { from: "ndjson", to: ["json", "csv", "xlsx"] },
  { from: "jsonl", to: ["json", "csv", "xlsx"] },
  { from: "xlsx", to: ["csv", "json", "yaml", "xml", "tsv"] },
  { from: "xls", to: ["csv", "json", "yaml", "xml", "xlsx", "tsv"] },
  { from: "tsv", to: ["csv", "json", "yaml", "xlsx"] },
  { from: "parquet", to: ["csv", "json", "xlsx"] },
];

// Audio conversions - expanded
export const AUDIO_CONVERSIONS: ConversionOption[] = [
  { from: "mp3", to: ["wav", "ogg", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac", "ac3"] },
  { from: "wav", to: ["mp3", "ogg", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac", "ac3"] },
  { from: "ogg", to: ["mp3", "wav", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac"] },
  { from: "flac", to: ["mp3", "wav", "ogg", "aac", "m4a", "wma", "opus", "aiff", "alac"] },
  { from: "aac", to: ["mp3", "wav", "ogg", "flac", "m4a", "wma", "opus", "aiff"] },
  { from: "m4a", to: ["mp3", "wav", "ogg", "flac", "aac", "wma", "opus", "aiff", "alac"] },
  { from: "wma", to: ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus"] },
  { from: "opus", to: ["mp3", "wav", "ogg", "flac", "aac", "m4a", "aiff"] },
  { from: "aiff", to: ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus", "alac"] },
  { from: "alac", to: ["mp3", "wav", "ogg", "flac", "aac", "m4a", "aiff"] },
  { from: "ape", to: ["mp3", "wav", "ogg", "flac", "aac", "m4a"] },
  { from: "ac3", to: ["mp3", "wav", "ogg", "flac", "aac", "m4a"] },
  { from: "amr", to: ["mp3", "wav", "ogg", "aac", "m4a"] },
];

// Video conversions - NEW with video-to-audio extraction
export const VIDEO_CONVERSIONS: ConversionOption[] = [
  // Video to video
  { from: "mp4", to: ["mkv", "avi", "mov", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a", "ts", "3gp"] },
  { from: "mkv", to: ["mp4", "avi", "mov", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a", "ts"] },
  { from: "avi", to: ["mp4", "mkv", "mov", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a"] },
  { from: "mov", to: ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a"] },
  { from: "wmv", to: ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac"] },
  { from: "flv", to: ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "aac"] },
  { from: "webm", to: ["mp4", "mkv", "avi", "mov", "gif", "mp3", "wav", "ogg", "flac", "aac", "opus"] },
  { from: "m4v", to: ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "aac", "m4a"] },
  { from: "3gp", to: ["mp4", "mkv", "avi", "webm", "mp3", "wav", "aac"] },
  { from: "mpeg", to: ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "aac"] },
  { from: "mpg", to: ["mp4", "mkv", "avi", "webm", "gif", "mp3", "wav", "ogg", "aac"] },
  { from: "ogv", to: ["mp4", "mkv", "webm", "gif", "ogg", "mp3", "wav"] },
  { from: "ts", to: ["mp4", "mkv", "avi", "webm", "mp3", "wav", "aac"] },
  { from: "vob", to: ["mp4", "mkv", "avi", "mp3", "wav", "ac3"] },
];

// Archive conversions - NEW
export const ARCHIVE_CONVERSIONS: ConversionOption[] = [
  { from: "zip", to: ["tar", "gz", "7z"] },
  { from: "tar", to: ["zip", "gz", "bz2", "xz"] },
  { from: "gz", to: ["zip", "tar"] },
  { from: "7z", to: ["zip", "tar"] },
  { from: "rar", to: ["zip", "tar", "7z"] },
  { from: "bz2", to: ["zip", "tar", "gz"] },
  { from: "xz", to: ["zip", "tar", "gz"] },
];

export const ALL_CONVERSIONS = [
  ...DOCUMENT_CONVERSIONS,
  ...IMAGE_CONVERSIONS,
  ...DATA_CONVERSIONS,
  ...AUDIO_CONVERSIONS,
  ...VIDEO_CONVERSIONS,
  ...ARCHIVE_CONVERSIONS,
];

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() || "";
}

export function getFileCategory(format: SupportedFormat): FileCategory {
  const documentFormats: string[] = ["epub", "docx", "doc", "odt", "md", "pdf", "html", "txt", "rtf", "tex", "latex", "pages"];
  const imageFormats: string[] = ["png", "jpg", "jpeg", "webp", "heic", "heif", "svg", "bmp", "tiff", "avif", "gif", "ico", "jxl", "raw", "psd"];
  const audioFormats: string[] = ["mp3", "wav", "ogg", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac", "ape", "ac3", "amr"];
  const videoFormats: string[] = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "3gp", "mpeg", "mpg", "ogv", "ts", "vob"];
  const archiveFormats: string[] = ["zip", "tar", "gz", "7z", "rar", "bz2", "xz"];
  const dataFormats: string[] = ["json", "csv", "yaml", "yml", "xml", "toml", "ini", "ndjson", "jsonl", "xlsx", "xls", "tsv", "parquet"];

  if (documentFormats.includes(format)) return "document";
  if (imageFormats.includes(format)) return "image";
  if (audioFormats.includes(format)) return "audio";
  if (videoFormats.includes(format)) return "video";
  if (archiveFormats.includes(format)) return "archive";
  if (dataFormats.includes(format)) return "data";
  return "data";
}

export function getAvailableTargets(sourceFormat: SupportedFormat): SupportedFormat[] {
  const conversion = ALL_CONVERSIONS.find((c) => c.from === sourceFormat);
  return conversion?.to || [];
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export const ACCEPTED_MIME_TYPES: Record<string, SupportedFormat> = {
  // Documents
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
  "text/rtf": "rtf",
  "application/x-tex": "tex",
  "text/x-tex": "tex",
  "application/x-latex": "latex",
  "text/x-latex": "latex",
  "application/vnd.apple.pages": "pages",

  // Images
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/svg+xml": "svg",
  "image/bmp": "bmp",
  "image/tiff": "tiff",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
  "image/jxl": "jxl",
  "image/x-raw": "raw",
  "image/vnd.adobe.photoshop": "psd",

  // Data
  "application/json": "json",
  "text/csv": "csv",
  "text/yaml": "yaml",
  "application/x-yaml": "yaml",
  "text/xml": "xml",
  "application/xml": "xml",
  "application/toml": "toml",
  "text/toml": "toml",
  "text/x-ini": "ini",
  "application/x-ndjson": "ndjson",
  "application/jsonl": "jsonl",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-excel": "xls",
  "text/tab-separated-values": "tsv",
  "application/vnd.apache.parquet": "parquet",

  // Audio
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/wave": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/flac": "flac",
  "audio/aac": "aac",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/x-ms-wma": "wma",
  "audio/opus": "opus",
  "audio/aiff": "aiff",
  "audio/x-aiff": "aiff",
  "audio/x-alac": "alac",
  "audio/ape": "ape",
  "audio/x-ape": "ape",
  "audio/ac3": "ac3",
  "audio/amr": "amr",

  // Video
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
  "video/dvd": "vob",

  // Archives
  "application/zip": "zip",
  "application/x-tar": "tar",
  "application/gzip": "gz",
  "application/x-gzip": "gz",
  "application/x-7z-compressed": "7z",
  "application/vnd.rar": "rar",
  "application/x-rar-compressed": "rar",
  "application/x-bzip2": "bz2",
  "application/x-xz": "xz",
};

export const FORMAT_LABELS: Record<SupportedFormat, string> = {
  // Documents
  epub: "EPUB",
  docx: "DOCX",
  doc: "DOC",
  odt: "ODT",
  md: "Markdown",
  pdf: "PDF",
  html: "HTML",
  txt: "Text",
  rtf: "RTF",
  tex: "TeX",
  latex: "LaTeX",
  pages: "Pages",

  // Images
  png: "PNG",
  jpg: "JPEG",
  jpeg: "JPEG",
  webp: "WebP",
  heic: "HEIC",
  heif: "HEIF",
  svg: "SVG",
  bmp: "BMP",
  tiff: "TIFF",
  avif: "AVIF",
  gif: "GIF",
  ico: "ICO",
  jxl: "JPEG XL",
  raw: "RAW",
  psd: "PSD",

  // Data
  json: "JSON",
  csv: "CSV",
  yaml: "YAML",
  yml: "YAML",
  xml: "XML",
  toml: "TOML",
  ini: "INI",
  ndjson: "NDJSON",
  jsonl: "JSON Lines",
  xlsx: "Excel",
  xls: "Excel (Legacy)",
  tsv: "TSV",
  parquet: "Parquet",

  // Audio
  mp3: "MP3",
  wav: "WAV",
  ogg: "OGG Vorbis",
  flac: "FLAC",
  aac: "AAC",
  m4a: "M4A",
  wma: "WMA",
  opus: "Opus",
  aiff: "AIFF",
  alac: "ALAC",
  ape: "APE",
  ac3: "AC3",
  amr: "AMR",

  // Video
  mp4: "MP4",
  mkv: "MKV",
  avi: "AVI",
  mov: "MOV",
  wmv: "WMV",
  flv: "FLV",
  webm: "WebM",
  m4v: "M4V",
  "3gp": "3GP",
  mpeg: "MPEG",
  mpg: "MPG",
  ogv: "OGV",
  ts: "MPEG-TS",
  vob: "VOB",

  // Archives
  zip: "ZIP",
  tar: "TAR",
  gz: "GZIP",
  "7z": "7-Zip",
  rar: "RAR",
  bz2: "BZIP2",
  xz: "XZ",
};

export const CATEGORY_COLORS: Record<FileCategory, string> = {
  document: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  image: "bg-green-500/10 text-green-600 dark:text-green-400",
  data: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  audio: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  video: "bg-red-500/10 text-red-600 dark:text-red-400",
  archive: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
};

// Helper to check if conversion extracts audio from video
export function isVideoToAudioConversion(from: SupportedFormat, to: SupportedFormat): boolean {
  const videoFormats: string[] = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "3gp", "mpeg", "mpg", "ogv", "ts", "vob"];
  const audioFormats: string[] = ["mp3", "wav", "ogg", "flac", "aac", "m4a", "wma", "opus", "aiff", "alac", "ac3"];
  return videoFormats.includes(from) && audioFormats.includes(to);
}

// Helper to check if conversion creates animated GIF from video
export function isVideoToGifConversion(from: SupportedFormat, to: SupportedFormat): boolean {
  const videoFormats: string[] = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "mpeg", "mpg", "ogv"];
  return videoFormats.includes(from) && to === "gif";
}
