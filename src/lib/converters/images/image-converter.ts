export type ImageOutputFormat = "png" | "jpg" | "jpeg" | "webp" | "gif" | "ico" | "bmp" | "tiff" | "avif";

async function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

async function canvasToBlob(canvas: HTMLCanvasElement, format: ImageOutputFormat, quality = 0.92): Promise<Blob> {
  // ICO format requires special handling
  if (format === "ico") {
    return createIco(canvas);
  }

  return new Promise((resolve, reject) => {
    const mimeType = format === "jpg" || format === "jpeg" ? "image/jpeg" : `image/${format}`;
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Failed to create blob from canvas"));
        }
      },
      mimeType,
      quality
    );
  });
}

// Create ICO file from canvas (basic implementation for favicon-like icons)
async function createIco(canvas: HTMLCanvasElement): Promise<Blob> {
  // Scale down to standard icon sizes if needed
  const sizes = [32, 16]; // Common favicon sizes
  const images: ImageData[] = [];

  for (const size of sizes) {
    const scaledCanvas = document.createElement("canvas");
    scaledCanvas.width = size;
    scaledCanvas.height = size;
    const ctx = scaledCanvas.getContext("2d");
    if (!ctx) continue;

    ctx.drawImage(canvas, 0, 0, size, size);
    images.push(ctx.getImageData(0, 0, size, size));
  }

  // Build ICO file
  const numImages = images.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const dataOffset = headerSize + (dirEntrySize * numImages);

  // Calculate total size
  let totalDataSize = 0;
  const imageDataSizes: number[] = [];
  for (const img of images) {
    const size = 40 + (img.width * img.height * 4) + ((img.width * img.height + 7) >> 3);
    imageDataSizes.push(size);
    totalDataSize += size;
  }

  const buffer = new ArrayBuffer(dataOffset + totalDataSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // ICO Header
  view.setUint16(0, 0, true);      // Reserved
  view.setUint16(2, 1, true);      // Type (1 = ICO)
  view.setUint16(4, numImages, true); // Number of images

  // Directory entries and image data
  let currentOffset = dataOffset;

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const entryOffset = headerSize + (i * dirEntrySize);

    // Directory entry
    bytes[entryOffset] = img.width < 256 ? img.width : 0;
    bytes[entryOffset + 1] = img.height < 256 ? img.height : 0;
    bytes[entryOffset + 2] = 0;     // Color palette
    bytes[entryOffset + 3] = 0;     // Reserved
    view.setUint16(entryOffset + 4, 1, true);   // Color planes
    view.setUint16(entryOffset + 6, 32, true);  // Bits per pixel
    view.setUint32(entryOffset + 8, imageDataSizes[i], true);  // Size
    view.setUint32(entryOffset + 12, currentOffset, true);     // Offset

    // BMP Info Header (BITMAPINFOHEADER)
    view.setUint32(currentOffset, 40, true);                   // Header size
    view.setInt32(currentOffset + 4, img.width, true);         // Width
    view.setInt32(currentOffset + 8, img.height * 2, true);    // Height (doubled for AND mask)
    view.setUint16(currentOffset + 12, 1, true);               // Planes
    view.setUint16(currentOffset + 14, 32, true);              // Bits per pixel
    view.setUint32(currentOffset + 16, 0, true);               // Compression

    // Pixel data (BGRA, bottom-up)
    let pixelOffset = currentOffset + 40;
    for (let y = img.height - 1; y >= 0; y--) {
      for (let x = 0; x < img.width; x++) {
        const srcIdx = (y * img.width + x) * 4;
        bytes[pixelOffset++] = img.data[srcIdx + 2];  // B
        bytes[pixelOffset++] = img.data[srcIdx + 1];  // G
        bytes[pixelOffset++] = img.data[srcIdx];      // R
        bytes[pixelOffset++] = img.data[srcIdx + 3];  // A
      }
    }

    // AND mask (all zeros for full transparency support)
    const maskRowBytes = ((img.width + 31) >> 5) << 2;
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < maskRowBytes; x++) {
        bytes[pixelOffset++] = 0;
      }
    }

    currentOffset += imageDataSizes[i];
  }

  return new Blob([buffer], { type: "image/x-icon" });
}

export async function convertImage(
  file: File,
  targetFormat: ImageOutputFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const img = await loadImage(file);
  onProgress?.(40);

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  if (targetFormat === "jpg" || targetFormat === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(img, 0, 0);
  onProgress?.(70);

  URL.revokeObjectURL(img.src);

  const blob = await canvasToBlob(canvas, targetFormat);
  onProgress?.(100);

  return blob;
}

export async function convertHeic(
  file: File,
  targetFormat: ImageOutputFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const heic2any = (await import("heic2any")).default;
  const mimeType = targetFormat === "jpg" || targetFormat === "jpeg" ? "image/jpeg" : `image/${targetFormat}`;

  const result = await heic2any({
    blob: file,
    toType: mimeType,
    quality: 0.92,
  });

  onProgress?.(80);

  const blob = Array.isArray(result) ? result[0] : result;
  onProgress?.(100);

  return blob;
}

export async function convertSvg(
  file: File,
  targetFormat: ImageOutputFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const svgText = await file.text();
  onProgress?.(20);

  const parser = new DOMParser();
  const svgDoc = parser.parseFromString(svgText, "image/svg+xml");
  const svgElement = svgDoc.documentElement;

  let width = parseInt(svgElement.getAttribute("width") || "0", 10);
  let height = parseInt(svgElement.getAttribute("height") || "0", 10);

  if (!width || !height) {
    const viewBox = svgElement.getAttribute("viewBox");
    if (viewBox) {
      const parts = viewBox.split(/\s+/);
      width = parseInt(parts[2], 10) || 800;
      height = parseInt(parts[3], 10) || 600;
    } else {
      width = 800;
      height = 600;
    }
  }

  onProgress?.(40);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  if (targetFormat === "jpg" || targetFormat === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const img = new Image();

  const svgBlob = new Blob([svgText], { type: "image/svg+xml" });
  const url = URL.createObjectURL(svgBlob);

  await new Promise<void>((resolve, reject) => {
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load SVG"));
    };
    img.src = url;
  });

  onProgress?.(70);

  const blob = await canvasToBlob(canvas, targetFormat);
  onProgress?.(100);

  return blob;
}

export async function imageToFormat(
  file: File,
  sourceFormat: string,
  targetFormat: ImageOutputFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const source = sourceFormat.toLowerCase();

  if (source === "heic" || source === "heif") {
    return convertHeic(file, targetFormat, onProgress);
  }

  if (source === "svg") {
    return convertSvg(file, targetFormat, onProgress);
  }

  return convertImage(file, targetFormat, onProgress);
}
