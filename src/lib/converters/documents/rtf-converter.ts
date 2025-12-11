import { jsPDF } from "jspdf";

// Simple RTF to text parser
function parseRtfToText(rtf: string): string {
  // Remove RTF header and control words
  let text = rtf;

  // Remove RTF groups and control words
  text = text.replace(/\\[a-z]+\d*\s?/gi, " ");
  text = text.replace(/\{[^{}]*\}/g, "");
  text = text.replace(/[{}]/g, "");

  // Handle special characters
  text = text.replace(/\\'([0-9a-f]{2})/gi, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16))
  );

  // Handle common RTF escape sequences
  text = text.replace(/\\par\s*/g, "\n");
  text = text.replace(/\\tab\s*/g, "\t");
  text = text.replace(/\\line\s*/g, "\n");
  text = text.replace(/\\\\/g, "\\");
  text = text.replace(/\\{/g, "{");
  text = text.replace(/\\}/g, "}");

  // Clean up whitespace
  text = text.replace(/\r\n/g, "\n");
  text = text.replace(/[ \t]+/g, " ");
  text = text.replace(/\n +/g, "\n");
  text = text.replace(/\n{3,}/g, "\n\n");

  return text.trim();
}

// Parse RTF to HTML (basic implementation)
function parseRtfToHtml(rtf: string): string {
  let html = rtf;

  // Track formatting state
  let inBold = false;
  let inItalic = false;
  let inUnderline = false;

  // Process RTF content
  const parts: string[] = [];
  let current = "";
  let i = 0;

  while (i < html.length) {
    if (html[i] === "\\") {
      // Control word
      let control = "\\";
      i++;
      while (i < html.length && /[a-z]/i.test(html[i])) {
        control += html[i];
        i++;
      }
      // Get parameter if any
      let param = "";
      while (i < html.length && /\d|-/.test(html[i])) {
        param += html[i];
        i++;
      }
      // Skip space after control word
      if (i < html.length && html[i] === " ") {
        i++;
      }

      // Handle control words
      switch (control) {
        case "\\par":
        case "\\line":
          parts.push(current);
          parts.push("<br>");
          current = "";
          break;
        case "\\tab":
          current += "&nbsp;&nbsp;&nbsp;&nbsp;";
          break;
        case "\\b":
          if (param === "0") {
            if (inBold) {
              current += "</strong>";
              inBold = false;
            }
          } else {
            if (!inBold) {
              current += "<strong>";
              inBold = true;
            }
          }
          break;
        case "\\i":
          if (param === "0") {
            if (inItalic) {
              current += "</em>";
              inItalic = false;
            }
          } else {
            if (!inItalic) {
              current += "<em>";
              inItalic = true;
            }
          }
          break;
        case "\\ul":
          if (param === "0") {
            if (inUnderline) {
              current += "</u>";
              inUnderline = false;
            }
          } else {
            if (!inUnderline) {
              current += "<u>";
              inUnderline = true;
            }
          }
          break;
        case "\\ulnone":
          if (inUnderline) {
            current += "</u>";
            inUnderline = false;
          }
          break;
        default:
          // Skip unknown control words
          break;
      }
    } else if (html[i] === "{" || html[i] === "}") {
      // Skip braces
      i++;
    } else if (html[i] === "\r" || html[i] === "\n") {
      // Skip raw newlines
      i++;
    } else {
      current += html[i];
      i++;
    }
  }

  // Close any open tags
  if (inBold) current += "</strong>";
  if (inItalic) current += "</em>";
  if (inUnderline) current += "</u>";

  parts.push(current);

  // Join and clean up
  let result = parts.join("");

  // Remove RTF header garbage
  result = result.replace(/rtf\d+.*?;/g, "");
  result = result.replace(/fonttbl.*?;/g, "");
  result = result.replace(/colortbl.*?;/g, "");

  // Clean up multiple breaks
  result = result.replace(/(<br>){3,}/g, "<br><br>");

  return result;
}

export async function rtfToTxt(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const rtfContent = await file.text();
  onProgress?.(40);

  const text = parseRtfToText(rtfContent);
  onProgress?.(100);

  return new Blob([text], { type: "text/plain" });
}

export async function rtfToHtml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const rtfContent = await file.text();
  onProgress?.(30);

  const title = file.name.replace(/\.rtf$/i, "");
  const content = parseRtfToHtml(rtfContent);
  onProgress?.(70);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
  </style>
</head>
<body>
${content}
</body>
</html>`;

  onProgress?.(100);
  return new Blob([html], { type: "text/html" });
}

export async function rtfToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const rtfContent = await file.text();
  onProgress?.(30);

  const text = parseRtfToText(rtfContent);
  onProgress?.(50);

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
      onProgress?.(50 + Math.round((i / totalLines) * 45));
    }
  }

  onProgress?.(100);
  return doc.output("blob");
}
