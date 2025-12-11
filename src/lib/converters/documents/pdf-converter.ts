import TurndownService from "turndown";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  // Use unpkg CDN for the legacy worker
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@4.4.168/legacy/build/pdf.worker.min.mjs`;
  return pdfjs;
}

export async function pdfToTxt(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const pdfjs = await getPdfJs();
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(20);

  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  let fullText = "";

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    fullText += pageText + "\n\n";

    onProgress?.(20 + Math.round((i / numPages) * 75));
  }

  onProgress?.(100);
  return new Blob([fullText.trim()], { type: "text/plain" });
}

export async function pdfToHtml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const pdfjs = await getPdfJs();
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(20);

  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  const title = file.name.replace(/\.pdf$/i, "");

  let htmlContent = "";

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    let pageHtml = `<section class="page" data-page="${i}">\n`;
    let currentY = -1;
    let lineText = "";

    for (const item of textContent.items) {
      if (!("str" in item)) continue;

      const y = Math.round((item as { transform: number[] }).transform[5]);

      if (currentY !== -1 && Math.abs(y - currentY) > 5) {
        if (lineText.trim()) {
          pageHtml += `<p>${lineText.trim()}</p>\n`;
        }
        lineText = "";
      }

      lineText += item.str + " ";
      currentY = y;
    }

    if (lineText.trim()) {
      pageHtml += `<p>${lineText.trim()}</p>\n`;
    }

    pageHtml += `</section>\n`;
    htmlContent += pageHtml;

    onProgress?.(20 + Math.round((i / numPages) * 70));
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
    .page { margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1px solid #ddd; }
    .page:last-child { border-bottom: none; }
    p { margin: 0.5em 0; }
  </style>
</head>
<body>
<h1>${title}</h1>
${htmlContent}
</body>
</html>`;

  onProgress?.(100);
  return new Blob([html], { type: "text/html" });
}

export async function pdfToMarkdown(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const htmlBlob = await pdfToHtml(file, (p) => onProgress?.(10 + p * 0.7));

  const htmlText = await htmlBlob.text();
  onProgress?.(85);

  const bodyMatch = htmlText.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const content = bodyMatch ? bodyMatch[1] : htmlText;

  const markdown = turndown.turndown(content);
  onProgress?.(100);

  return new Blob([markdown], { type: "text/markdown" });
}

async function renderPageToCanvas(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  page: any,
  scale: number
): Promise<HTMLCanvasElement> {
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Failed to get canvas context");

  // Use the render task with canvas property for newer pdf.js versions
  const renderContext = {
    canvasContext: ctx,
    viewport,
    canvas,
  };

  await page.render(renderContext as Parameters<typeof page.render>[0]).promise;
  return canvas;
}

export async function pdfToImages(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);

  const pdfjs = await getPdfJs();
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(20);

  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;

  if (numPages === 1) {
    const page = await pdf.getPage(1);
    const canvas = await renderPageToCanvas(page, 2.0);
    onProgress?.(90);

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            onProgress?.(100);
            resolve(blob);
          } else {
            reject(new Error("Failed to create image from PDF"));
          }
        },
        "image/png",
        1.0
      );
    });
  }

  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const canvas = await renderPageToCanvas(page, 2.0);

    const dataUrl = canvas.toDataURL("image/png");
    const base64 = dataUrl.split(",")[1];
    zip.file(`page-${String(i).padStart(3, "0")}.png`, base64, { base64: true });

    onProgress?.(20 + Math.round((i / numPages) * 70));
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  onProgress?.(100);

  return zipBlob;
}
