import { marked } from "marked";

export async function markdownToDocx(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  // Convert markdown to HTML first
  const htmlContent = await marked(text);
  onProgress?.(50);

  // Create a simple DOCX using HTML-in-DOCX approach
  // This uses the Microsoft Word HTML format which Word can open
  const title = file.name.replace(/\.md$/i, "");

  const docxHtml = `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    body { font-family: 'Calibri', sans-serif; font-size: 11pt; line-height: 1.5; }
    h1 { font-size: 24pt; font-weight: bold; margin-top: 24pt; margin-bottom: 6pt; }
    h2 { font-size: 18pt; font-weight: bold; margin-top: 18pt; margin-bottom: 6pt; }
    h3 { font-size: 14pt; font-weight: bold; margin-top: 14pt; margin-bottom: 6pt; }
    p { margin-top: 0; margin-bottom: 10pt; }
    code { font-family: 'Consolas', monospace; background-color: #f5f5f5; padding: 2px 4px; }
    pre { font-family: 'Consolas', monospace; background-color: #f5f5f5; padding: 10px; white-space: pre-wrap; }
    blockquote { border-left: 4px solid #ddd; margin-left: 0; padding-left: 16px; color: #666; }
    ul, ol { margin-top: 0; margin-bottom: 10pt; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f5f5f5; }
  </style>
</head>
<body>
${htmlContent}
</body>
</html>`;

  onProgress?.(90);

  // Create blob with Word-compatible MIME type
  const blob = new Blob([docxHtml], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  onProgress?.(100);
  return blob;
}
