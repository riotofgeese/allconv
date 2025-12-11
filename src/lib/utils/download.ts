export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getOutputFilename(
  originalName: string,
  targetFormat: string,
  blob?: Blob
): string {
  const baseName = originalName.replace(/\.[^/.]+$/, "");

  // If it's a zip file (multi-page PDF to images), use .zip extension
  if (blob?.type === "application/zip") {
    return `${baseName}-images.zip`;
  }

  return `${baseName}.${targetFormat}`;
}
