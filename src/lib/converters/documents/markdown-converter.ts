import { marked } from "marked";
import { jsPDF } from "jspdf";

export async function markdownToHtml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const htmlContent = await marked(text);
  onProgress?.(70);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${file.name.replace(/\.md$/i, "")}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; color: #333; }
    h1, h2, h3, h4, h5, h6 { margin-top: 1.5em; margin-bottom: 0.5em; }
    h1 { border-bottom: 2px solid #333; padding-bottom: 0.3em; }
    h2 { border-bottom: 1px solid #ddd; padding-bottom: 0.2em; }
    p { margin: 1em 0; }
    code { background: #f5f5f5; padding: 0.2em 0.4em; border-radius: 3px; font-family: monospace; }
    pre { background: #f5f5f5; padding: 1em; border-radius: 5px; overflow-x: auto; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 4px solid #ddd; margin: 1em 0; padding-left: 1em; color: #666; }
    a { color: #0066cc; }
    img { max-width: 100%; height: auto; }
    table { border-collapse: collapse; width: 100%; margin: 1em 0; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f5f5f5; }
    ul, ol { margin: 1em 0; padding-left: 2em; }
    li { margin: 0.5em 0; }
    hr { border: none; border-top: 1px solid #ddd; margin: 2em 0; }
  </style>
</head>
<body>
${htmlContent}
</body>
</html>`;

  onProgress?.(100);
  return new Blob([html], { type: "text/html" });
}

export async function markdownToTxt(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(50);

  const plainText = text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/```[\s\S]*?```/g, (match) => match.replace(/```\w*\n?/g, ""))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "[Image: $1]")
    .replace(/^>\s+/gm, "")
    .replace(/^[-*+]\s+/gm, "• ")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^---+$/gm, "\n---\n");

  onProgress?.(100);
  return new Blob([plainText], { type: "text/plain" });
}

export async function markdownToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(20);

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

  const lines = text.split("\n");
  const totalLines = lines.length;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    let fontSize = 11;
    let fontStyle = "normal";

    if (line.startsWith("# ")) {
      fontSize = 20;
      fontStyle = "bold";
      line = line.substring(2);
    } else if (line.startsWith("## ")) {
      fontSize = 16;
      fontStyle = "bold";
      line = line.substring(3);
    } else if (line.startsWith("### ")) {
      fontSize = 14;
      fontStyle = "bold";
      line = line.substring(4);
    } else if (line.startsWith("#### ")) {
      fontSize = 12;
      fontStyle = "bold";
      line = line.substring(5);
    }

    line = line
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/_([^_]+)_/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

    if (line.trim() === "" || line.match(/^---+$/)) {
      y += 3;
      continue;
    }

    doc.setFontSize(fontSize);
    doc.setFont("helvetica", fontStyle as "normal" | "bold" | "italic" | "bolditalic");

    const splitLines = doc.splitTextToSize(line, maxWidth);
    const lineHeight = fontSize * 0.4;

    for (const splitLine of splitLines) {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(splitLine, margin, y);
      y += lineHeight;
    }

    y += 2;

    if (i % 20 === 0) {
      onProgress?.(20 + Math.round((i / totalLines) * 75));
    }
  }

  onProgress?.(100);
  return doc.output("blob");
}
