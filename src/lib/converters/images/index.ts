export { imageToFormat, convertImage, convertHeic, convertSvg } from "./image-converter";
export { imageToPdf } from "./image-to-pdf";

// GIF and ICO conversion helpers
export const imageToGif = (file: File, sourceFormat: string, onProgress?: (progress: number) => void) =>
  import("./image-converter").then(m => m.imageToFormat(file, sourceFormat, "gif", onProgress));

export const imageToIco = (file: File, sourceFormat: string, onProgress?: (progress: number) => void) =>
  import("./image-converter").then(m => m.imageToFormat(file, sourceFormat, "ico", onProgress));
