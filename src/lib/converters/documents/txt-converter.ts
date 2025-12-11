import { jsPDF } from "jspdf";

export async function txtToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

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

  const lines = doc.splitTextToSize(text, maxWidth);
  const totalLines = lines.length;

  for (let i = 0; i < lines.length; i++) {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(lines[i], margin, y);
    y += 5;

    if (i % 50 === 0) {
      onProgress?.(30 + Math.round((i / totalLines) * 65));
    }
  }

  onProgress?.(100);
  return doc.output("blob");
}

export async function txtToMarkdown(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(50);

  // Wrap text content in a basic markdown structure
  const title = file.name.replace(/\.txt$/i, "");
  const markdown = `# ${title}\n\n${text}`;

  onProgress?.(100);
  return new Blob([markdown], { type: "text/markdown" });
}

export async function txtToHtml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const title = file.name.replace(/\.txt$/i, "");

  // Convert text to HTML, preserving line breaks
  const htmlContent = text
    .split("\n")
    .map((line) => (line.trim() ? `<p>${escapeHtml(line)}</p>` : "<br>"))
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
    p { margin: 0.5em 0; }
  </style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
${htmlContent}
</body>
</html>`;

  onProgress?.(100);
  return new Blob([html], { type: "text/html" });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
