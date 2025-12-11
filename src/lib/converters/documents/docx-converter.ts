import mammoth from "mammoth";
import TurndownService from "turndown";
import { jsPDF } from "jspdf";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

export async function docxToHtml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(30);

  const result = await mammoth.convertToHtml({ arrayBuffer });
  onProgress?.(70);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${file.name.replace(".docx", "")}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
    h1, h2, h3 { margin-top: 1.5em; }
    p { margin: 1em 0; }
    table { border-collapse: collapse; width: 100%; margin: 1em 0; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f5f5f5; }
  </style>
</head>
<body>
${result.value}
</body>
</html>`;

  onProgress?.(100);
  return new Blob([html], { type: "text/html" });
}

export async function docxToMarkdown(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(30);

  const result = await mammoth.convertToHtml({ arrayBuffer });
  onProgress?.(60);

  const markdown = turndown.turndown(result.value);
  onProgress?.(100);

  return new Blob([markdown], { type: "text/markdown" });
}

export async function docxToTxt(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(30);

  const result = await mammoth.extractRawText({ arrayBuffer });
  onProgress?.(100);

  return new Blob([result.value], { type: "text/plain" });
}

export async function docxToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(20);

  const result = await mammoth.extractRawText({ arrayBuffer });
  onProgress?.(40);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");

  const lines = doc.splitTextToSize(result.value, maxWidth);
  const totalLines = lines.length;

  for (let i = 0; i < lines.length; i++) {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(lines[i], margin, y);
    y += 5;

    if (i % 50 === 0) {
      onProgress?.(40 + Math.round((i / totalLines) * 55));
    }
  }

  onProgress?.(100);
  return doc.output("blob");
}
