import { SupportedFormat, getFileCategory } from "@/types/converter";

import {
  epubToMarkdown,
  epubToHtml,
  epubToTxt,
  epubToPdf,
  docxToMarkdown,
  docxToHtml,
  docxToTxt,
  docxToPdf,
  markdownToHtml,
  markdownToTxt,
  markdownToPdf,
  markdownToDocx,
  htmlToMarkdown,
  htmlToTxt,
  htmlToPdf,
  pdfToTxt,
  pdfToHtml,
  pdfToMarkdown,
  pdfToImages,
  txtToPdf,
  txtToMarkdown,
  txtToHtml,
  rtfToTxt,
  rtfToHtml,
  rtfToPdf,
} from "./documents";

import { imageToFormat, imageToPdf } from "./images";

import {
  jsonToCsv,
  jsonToYaml,
  jsonToXml,
  csvToJson,
  csvToYaml,
  csvToXml,
  yamlToJson,
  yamlToCsv,
  yamlToXml,
  xmlToJson,
  xmlToCsv,
  xmlToYaml,
  tomlToJson,
  tomlToYaml,
  jsonToToml,
  yamlToToml,
} from "./data";

import {
  mp3ToWav,
  mp3ToOgg,
  mp3ToFlac,
  mp3ToAac,
  mp3ToM4a,
  mp3ToWebm,
  wavToMp3,
  wavToOgg,
  wavToFlac,
  wavToAac,
  wavToM4a,
  wavToWebm,
  oggToMp3,
  oggToWav,
  oggToFlac,
  oggToAac,
  oggToM4a,
  oggToWebm,
  flacToMp3,
  flacToWav,
  flacToOgg,
  flacToAac,
  flacToM4a,
  flacToWebm,
  aacToMp3,
  aacToWav,
  aacToOgg,
  aacToFlac,
  aacToM4a,
  aacToWebm,
  m4aToMp3,
  m4aToWav,
  m4aToOgg,
  m4aToFlac,
  m4aToAac,
  m4aToWebm,
  webmToMp3,
  webmToWav,
  webmToOgg,
  webmToFlac,
  webmToAac,
  webmToM4a,
} from "./audio";

import { convertVideo, isVideoFormat, VideoFormat, VideoOutputFormat } from "./video/video-converter";

export type ConverterFunction = (
  file: File,
  onProgress?: (progress: number) => void
) => Promise<Blob>;

type ConverterMap = {
  [source in SupportedFormat]?: {
    [target in SupportedFormat]?: ConverterFunction;
  };
};

// Create video converter wrapper functions
function createVideoConverter(sourceFormat: VideoFormat, targetFormat: VideoOutputFormat): ConverterFunction {
  return (file: File, onProgress?: (progress: number) => void) =>
    convertVideo(file, sourceFormat, targetFormat, onProgress);
}

// Video formats and their targets
const videoFormats: VideoFormat[] = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "3gp", "mpeg", "mpg", "ogv", "ts", "vob"];
const videoTargets: VideoOutputFormat[] = ["mp4", "mkv", "avi", "mov", "webm", "gif", "mp3", "wav", "ogg", "flac", "aac", "m4a"];

// Build video converters dynamically
const videoConverters: ConverterMap = {};
for (const source of videoFormats) {
  videoConverters[source] = {};
  for (const target of videoTargets) {
    if (source !== target) {
      videoConverters[source]![target as SupportedFormat] = createVideoConverter(source, target);
    }
  }
}

const converters: ConverterMap = {
  // Document converters
  epub: {
    md: epubToMarkdown,
    html: epubToHtml,
    txt: epubToTxt,
    pdf: epubToPdf,
  },
  docx: {
    md: docxToMarkdown,
    html: docxToHtml,
    txt: docxToTxt,
    pdf: docxToPdf,
  },
  md: {
    html: markdownToHtml,
    txt: markdownToTxt,
    pdf: markdownToPdf,
    docx: markdownToDocx,
  },
  html: {
    md: htmlToMarkdown,
    txt: htmlToTxt,
    pdf: htmlToPdf,
  },
  pdf: {
    txt: pdfToTxt,
    html: pdfToHtml,
    md: pdfToMarkdown,
    png: pdfToImages,
    jpg: pdfToImages,
  },
  txt: {
    pdf: txtToPdf,
    md: txtToMarkdown,
    html: txtToHtml,
  },
  rtf: {
    txt: rtfToTxt,
    html: rtfToHtml,
    pdf: rtfToPdf,
  },

  // Image converters - all formats can convert to PDF and other image formats
  png: {
    jpg: (file, onProgress) => imageToFormat(file, "png", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "png", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "png", "gif", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "png", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "png", "avif", onProgress),
    pdf: imageToPdf,
    bmp: (file, onProgress) => imageToFormat(file, "png", "bmp", onProgress),
    tiff: (file, onProgress) => imageToFormat(file, "png", "tiff", onProgress),
  },
  jpg: {
    png: (file, onProgress) => imageToFormat(file, "jpg", "png", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "jpg", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "jpg", "gif", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "jpg", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "jpg", "avif", onProgress),
    pdf: imageToPdf,
    bmp: (file, onProgress) => imageToFormat(file, "jpg", "bmp", onProgress),
    tiff: (file, onProgress) => imageToFormat(file, "jpg", "tiff", onProgress),
  },
  jpeg: {
    png: (file, onProgress) => imageToFormat(file, "jpeg", "png", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "jpeg", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "jpeg", "gif", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "jpeg", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "jpeg", "avif", onProgress),
    pdf: imageToPdf,
    bmp: (file, onProgress) => imageToFormat(file, "jpeg", "bmp", onProgress),
    tiff: (file, onProgress) => imageToFormat(file, "jpeg", "tiff", onProgress),
  },
  webp: {
    png: (file, onProgress) => imageToFormat(file, "webp", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "webp", "jpg", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "webp", "gif", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "webp", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "webp", "avif", onProgress),
    pdf: imageToPdf,
    bmp: (file, onProgress) => imageToFormat(file, "webp", "bmp", onProgress),
    tiff: (file, onProgress) => imageToFormat(file, "webp", "tiff", onProgress),
  },
  heic: {
    png: (file, onProgress) => imageToFormat(file, "heic", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "heic", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "heic", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "heic", "gif", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "heic", "avif", onProgress),
    pdf: imageToPdf,
  },
  svg: {
    png: (file, onProgress) => imageToFormat(file, "svg", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "svg", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "svg", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "svg", "gif", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "svg", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "svg", "avif", onProgress),
    pdf: imageToPdf,
  },
  bmp: {
    png: (file, onProgress) => imageToFormat(file, "bmp", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "bmp", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "bmp", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "bmp", "gif", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "bmp", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "bmp", "avif", onProgress),
    pdf: imageToPdf,
    tiff: (file, onProgress) => imageToFormat(file, "bmp", "tiff", onProgress),
  },
  tiff: {
    png: (file, onProgress) => imageToFormat(file, "tiff", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "tiff", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "tiff", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "tiff", "gif", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "tiff", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "tiff", "avif", onProgress),
    pdf: imageToPdf,
    bmp: (file, onProgress) => imageToFormat(file, "tiff", "bmp", onProgress),
  },
  avif: {
    png: (file, onProgress) => imageToFormat(file, "avif", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "avif", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "avif", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "avif", "gif", onProgress),
    bmp: (file, onProgress) => imageToFormat(file, "avif", "bmp", onProgress),
    tiff: (file, onProgress) => imageToFormat(file, "avif", "tiff", onProgress),
  },
  gif: {
    png: (file, onProgress) => imageToFormat(file, "gif", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "gif", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "gif", "webp", onProgress),
    ico: (file, onProgress) => imageToFormat(file, "gif", "ico", onProgress),
    avif: (file, onProgress) => imageToFormat(file, "gif", "avif", onProgress),
    pdf: imageToPdf,
  },
  ico: {
    png: (file, onProgress) => imageToFormat(file, "ico", "png", onProgress),
    jpg: (file, onProgress) => imageToFormat(file, "ico", "jpg", onProgress),
    webp: (file, onProgress) => imageToFormat(file, "ico", "webp", onProgress),
    gif: (file, onProgress) => imageToFormat(file, "ico", "gif", onProgress),
    bmp: (file, onProgress) => imageToFormat(file, "ico", "bmp", onProgress),
  },

  // Data converters
  json: {
    csv: jsonToCsv,
    yaml: jsonToYaml,
    xml: jsonToXml,
    toml: jsonToToml,
  },
  csv: {
    json: csvToJson,
    yaml: csvToYaml,
    xml: csvToXml,
  },
  yaml: {
    json: yamlToJson,
    csv: yamlToCsv,
    xml: yamlToXml,
    toml: yamlToToml,
  },
  yml: {
    json: yamlToJson,
    csv: yamlToCsv,
    xml: yamlToXml,
    toml: yamlToToml,
  },
  xml: {
    json: xmlToJson,
    csv: xmlToCsv,
    yaml: xmlToYaml,
  },
  toml: {
    json: tomlToJson,
    yaml: tomlToYaml,
  },

  // Audio converters
  mp3: {
    wav: mp3ToWav,
    ogg: mp3ToOgg,
    flac: mp3ToFlac,
    aac: mp3ToAac,
    m4a: mp3ToM4a,
    webm: mp3ToWebm,
  },
  wav: {
    mp3: wavToMp3,
    ogg: wavToOgg,
    flac: wavToFlac,
    aac: wavToAac,
    m4a: wavToM4a,
    webm: wavToWebm,
  },
  ogg: {
    mp3: oggToMp3,
    wav: oggToWav,
    flac: oggToFlac,
    aac: oggToAac,
    m4a: oggToM4a,
    webm: oggToWebm,
  },
  flac: {
    mp3: flacToMp3,
    wav: flacToWav,
    ogg: flacToOgg,
    aac: flacToAac,
    m4a: flacToM4a,
    webm: flacToWebm,
  },
  aac: {
    mp3: aacToMp3,
    wav: aacToWav,
    ogg: aacToOgg,
    flac: aacToFlac,
    m4a: aacToM4a,
    webm: aacToWebm,
  },
  m4a: {
    mp3: m4aToMp3,
    wav: m4aToWav,
    ogg: m4aToOgg,
    flac: m4aToFlac,
    aac: m4aToAac,
    webm: m4aToWebm,
  },
  webm: {
    mp3: webmToMp3,
    wav: webmToWav,
    ogg: webmToOgg,
    flac: webmToFlac,
    aac: webmToAac,
    m4a: webmToM4a,
  },

  // Video converters - dynamically added
  ...videoConverters,
};

export function getConverter(
  sourceFormat: SupportedFormat,
  targetFormat: SupportedFormat
): ConverterFunction | undefined {
  return converters[sourceFormat]?.[targetFormat];
}

export async function convert(
  file: File,
  sourceFormat: SupportedFormat,
  targetFormat: SupportedFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const converter = getConverter(sourceFormat, targetFormat);

  if (!converter) {
    throw new Error(`No converter available for ${sourceFormat} to ${targetFormat}`);
  }

  return converter(file, onProgress);
}

// Export video utilities
export { isVideoFormat, convertVideo };
