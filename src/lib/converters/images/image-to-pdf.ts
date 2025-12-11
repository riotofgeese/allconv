import { jsPDF } from "jspdf";

export async function imageToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const img = await loadImageFromFile(file);
  onProgress?.(40);

  // Determine page orientation based on image dimensions
  const orientation = img.width > img.height ? "landscape" : "portrait";

  // Create PDF with appropriate size
  const doc = new jsPDF({
    orientation,
    unit: "px",
    format: [img.width, img.height],
  });

  onProgress?.(60);

  // Add the image to fill the entire page
  doc.addImage(
    img.dataUrl,
    getImageFormat(file.type),
    0,
    0,
    img.width,
    img.height
  );

  onProgress?.(90);

  const blob = doc.output("blob");
  onProgress?.(100);

  return blob;
}

interface LoadedImage {
  width: number;
  height: number;
  dataUrl: string;
}

async function loadImageFromFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          dataUrl,
        });
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function getImageFormat(mimeType: string): "JPEG" | "PNG" | "WEBP" {
  if (mimeType.includes("png")) return "PNG";
  if (mimeType.includes("webp")) return "WEBP";
  return "JPEG";
}
