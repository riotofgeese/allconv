export type FileCategory = "document" | "image" | "data" | "audio";

export type DocumentFormat = "epub" | "docx" | "md" | "pdf" | "html" | "txt" | "rtf";
export type ImageFormat = "png" | "jpg" | "jpeg" | "webp" | "heic" | "svg" | "bmp" | "tiff" | "avif" | "gif" | "ico";
export type DataFormat = "json" | "csv" | "yaml" | "yml" | "xml" | "toml";
export type AudioFormat = "mp3" | "wav" | "ogg" | "flac" | "aac" | "m4a" | "webm";

export type SupportedFormat = DocumentFormat | ImageFormat | DataFormat | AudioFormat;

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

export const DOCUMENT_CONVERSIONS: ConversionOption[] = [
  { from: "epub", to: ["md", "pdf", "html", "txt"] },
  { from: "docx", to: ["md", "pdf", "html", "txt"] },
  { from: "md", to: ["pdf", "html", "txt", "docx"] },
  { from: "pdf", to: ["txt", "html", "md", "png"] },
  { from: "html", to: ["md", "pdf", "txt"] },
  { from: "txt", to: ["pdf", "md", "html"] },
  { from: "rtf", to: ["txt", "html", "pdf"] },
];

export const IMAGE_CONVERSIONS: ConversionOption[] = [
  { from: "png", to: ["jpg", "webp", "pdf", "bmp", "tiff", "gif", "ico"] },
  { from: "jpg", to: ["png", "webp", "pdf", "bmp", "tiff", "gif", "ico"] },
  { from: "jpeg", to: ["png", "webp", "pdf", "bmp", "tiff", "gif", "ico"] },
  { from: "webp", to: ["png", "jpg", "pdf", "bmp", "tiff", "gif", "ico"] },
  { from: "heic", to: ["png", "jpg", "webp", "pdf", "gif"] },
  { from: "svg", to: ["png", "jpg", "webp", "pdf", "gif", "ico"] },
  { from: "bmp", to: ["png", "jpg", "webp", "pdf", "tiff", "gif", "ico"] },
  { from: "tiff", to: ["png", "jpg", "webp", "pdf", "bmp", "gif", "ico"] },
  { from: "gif", to: ["png", "jpg", "webp", "pdf", "ico"] },
  { from: "ico", to: ["png", "jpg", "webp", "gif"] },
];

export const DATA_CONVERSIONS: ConversionOption[] = [
  { from: "json", to: ["csv", "yaml", "xml", "toml"] },
  { from: "csv", to: ["json", "yaml", "xml"] },
  { from: "yaml", to: ["json", "csv", "xml", "toml"] },
  { from: "yml", to: ["json", "csv", "xml", "toml"] },
  { from: "xml", to: ["json", "csv", "yaml"] },
  { from: "toml", to: ["json", "yaml"] },
];

export const AUDIO_CONVERSIONS: ConversionOption[] = [
  { from: "mp3", to: ["wav", "ogg", "flac", "aac", "m4a", "webm"] },
  { from: "wav", to: ["mp3", "ogg", "flac", "aac", "m4a", "webm"] },
  { from: "ogg", to: ["mp3", "wav", "flac", "aac", "m4a", "webm"] },
  { from: "flac", to: ["mp3", "wav", "ogg", "aac", "m4a", "webm"] },
  { from: "aac", to: ["mp3", "wav", "ogg", "flac", "m4a", "webm"] },
  { from: "m4a", to: ["mp3", "wav", "ogg", "flac", "aac", "webm"] },
  { from: "webm", to: ["mp3", "wav", "ogg", "flac", "aac", "m4a"] },
];

export const ALL_CONVERSIONS = [
  ...DOCUMENT_CONVERSIONS,
  ...IMAGE_CONVERSIONS,
  ...DATA_CONVERSIONS,
  ...AUDIO_CONVERSIONS,
];

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() || "";
}

export function getFileCategory(format: SupportedFormat): FileCategory {
  const documentFormats: SupportedFormat[] = ["epub", "docx", "md", "pdf", "html", "txt", "rtf"];
  const imageFormats: SupportedFormat[] = ["png", "jpg", "jpeg", "webp", "heic", "svg", "bmp", "tiff", "avif", "gif", "ico"];
  const audioFormats: SupportedFormat[] = ["mp3", "wav", "ogg", "flac", "aac", "m4a", "webm"];

  if (documentFormats.includes(format)) return "document";
  if (imageFormats.includes(format)) return "image";
  if (audioFormats.includes(format)) return "audio";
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
  "text/markdown": "md",
  "text/x-markdown": "md",
  "application/pdf": "pdf",
  "text/html": "html",
  "text/plain": "txt",
  "application/rtf": "rtf",
  "text/rtf": "rtf",
  // Images
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heic",
  "image/svg+xml": "svg",
  "image/bmp": "bmp",
  "image/tiff": "tiff",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
  // Data
  "application/json": "json",
  "text/csv": "csv",
  "text/yaml": "yaml",
  "application/x-yaml": "yaml",
  "text/xml": "xml",
  "application/xml": "xml",
  "application/toml": "toml",
  "text/toml": "toml",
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
  "audio/webm": "webm",
};

export const FORMAT_LABELS: Record<SupportedFormat, string> = {
  // Documents
  epub: "EPUB",
  docx: "DOCX",
  md: "Markdown",
  pdf: "PDF",
  html: "HTML",
  txt: "Text",
  rtf: "RTF",
  // Images
  png: "PNG",
  jpg: "JPEG",
  jpeg: "JPEG",
  webp: "WebP",
  heic: "HEIC",
  svg: "SVG",
  bmp: "BMP",
  tiff: "TIFF",
  avif: "AVIF",
  gif: "GIF",
  ico: "ICO",
  // Data
  json: "JSON",
  csv: "CSV",
  yaml: "YAML",
  yml: "YAML",
  xml: "XML",
  toml: "TOML",
  // Audio
  mp3: "MP3",
  wav: "WAV",
  ogg: "OGG",
  flac: "FLAC",
  aac: "AAC",
  m4a: "M4A",
  webm: "WebM Audio",
};

export const CATEGORY_COLORS: Record<FileCategory, string> = {
  document: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  image: "bg-green-500/10 text-green-600 dark:text-green-400",
  data: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  audio: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};
