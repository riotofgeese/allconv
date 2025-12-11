import JSZip from "jszip";
import TurndownService from "turndown";
import { jsPDF } from "jspdf";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

interface EpubContent {
  title: string;
  chapters: Array<{
    title: string;
    content: string;
  }>;
}

async function parseEpub(file: File): Promise<EpubContent> {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  let opfPath = "";
  let opfContent = "";

  const containerXml = await zip.file("META-INF/container.xml")?.async("text");
  if (containerXml) {
    const rootfileMatch = containerXml.match(/full-path="([^"]+)"/);
    if (rootfileMatch) {
      opfPath = rootfileMatch[1];
      const opfDir = opfPath.substring(0, opfPath.lastIndexOf("/") + 1);
      opfContent = (await zip.file(opfPath)?.async("text")) || "";
    }
  }

  const titleMatch = opfContent.match(/<dc:title[^>]*>([^<]+)<\/dc:title>/i);
  const title = titleMatch ? titleMatch[1] : file.name.replace(".epub", "");

  const spineMatch = opfContent.match(/<spine[^>]*>([\s\S]*?)<\/spine>/i);
  const manifestMatch = opfContent.match(/<manifest[^>]*>([\s\S]*?)<\/manifest>/i);

  const manifest: Record<string, string> = {};
  if (manifestMatch) {
    const itemMatches = manifestMatch[1].matchAll(/<item[^>]+id="([^"]+)"[^>]+href="([^"]+)"[^>]*>/gi);
    for (const match of itemMatches) {
      manifest[match[1]] = match[2];
    }
  }

  const chapters: Array<{ title: string; content: string }> = [];

  if (spineMatch) {
    const itemrefMatches = spineMatch[1].matchAll(/idref="([^"]+)"/gi);
    const opfDir = opfPath.substring(0, opfPath.lastIndexOf("/") + 1);

    let chapterIndex = 1;
    for (const match of itemrefMatches) {
      const idref = match[1];
      const href = manifest[idref];
      if (href) {
        const fullPath = opfDir + href;
        const content = await zip.file(fullPath)?.async("text");
        if (content) {
          const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
          const htmlContent = bodyMatch ? bodyMatch[1] : content;

          const chapterTitleMatch = htmlContent.match(/<h[1-3][^>]*>([^<]+)<\/h[1-3]>/i);
          const chapterTitle = chapterTitleMatch ? chapterTitleMatch[1].trim() : `Chapter ${chapterIndex}`;

          chapters.push({
            title: chapterTitle,
            content: htmlContent,
          });
          chapterIndex++;
        }
      }
    }
  }

  return { title, chapters };
}

export async function epubToMarkdown(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const epub = await parseEpub(file);
  onProgress?.(40);

  let markdown = `# ${epub.title}\n\n`;

  const totalChapters = epub.chapters.length;
  for (let i = 0; i < epub.chapters.length; i++) {
    const chapter = epub.chapters[i];
    markdown += `## ${chapter.title}\n\n`;
    markdown += turndown.turndown(chapter.content);
    markdown += "\n\n---\n\n";
    onProgress?.(40 + Math.round((i / totalChapters) * 50));
  }

  onProgress?.(100);
  return new Blob([markdown], { type: "text/markdown" });
}

export async function epubToHtml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const epub = await parseEpub(file);
  onProgress?.(40);

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${epub.title}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
    h1 { border-bottom: 2px solid #333; padding-bottom: 0.5rem; }
    h2 { margin-top: 2rem; color: #444; }
    hr { margin: 2rem 0; border: none; border-top: 1px solid #ddd; }
  </style>
</head>
<body>
  <h1>${epub.title}</h1>
`;

  const totalChapters = epub.chapters.length;
  for (let i = 0; i < epub.chapters.length; i++) {
    const chapter = epub.chapters[i];
    html += `  <section>
    <h2>${chapter.title}</h2>
    ${chapter.content}
  </section>
  <hr>
`;
    onProgress?.(40 + Math.round((i / totalChapters) * 50));
  }

  html += `</body>
</html>`;

  onProgress?.(100);
  return new Blob([html], { type: "text/html" });
}

export async function epubToTxt(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const epub = await parseEpub(file);
  onProgress?.(40);

  let text = `${epub.title}\n${"=".repeat(epub.title.length)}\n\n`;

  const totalChapters = epub.chapters.length;
  for (let i = 0; i < epub.chapters.length; i++) {
    const chapter = epub.chapters[i];
    text += `${chapter.title}\n${"-".repeat(chapter.title.length)}\n\n`;

    const plainText = chapter.content
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\n\s*\n\s*\n/g, "\n\n")
      .trim();

    text += plainText + "\n\n---\n\n";
    onProgress?.(40 + Math.round((i / totalChapters) * 50));
  }

  onProgress?.(100);
  return new Blob([text], { type: "text/plain" });
}

export async function epubToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const epub = await parseEpub(file);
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

  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  const titleLines = doc.splitTextToSize(epub.title, maxWidth);
  doc.text(titleLines, pageWidth / 2, y, { align: "center" });
  y += titleLines.length * 10 + 10;

  const totalChapters = epub.chapters.length;
  for (let i = 0; i < epub.chapters.length; i++) {
    const chapter = epub.chapters[i];

    if (y > pageHeight - margin * 2) {
      doc.addPage();
      y = margin;
    }

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    const chapterTitleLines = doc.splitTextToSize(chapter.title, maxWidth);
    doc.text(chapterTitleLines, margin, y);
    y += chapterTitleLines.length * 7 + 5;

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");

    const plainText = chapter.content
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();

    const contentLines = doc.splitTextToSize(plainText, maxWidth);
    for (const line of contentLines) {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += 5;
    }

    y += 10;
    onProgress?.(30 + Math.round((i / totalChapters) * 60));
  }

  onProgress?.(100);
  return doc.output("blob");
}
