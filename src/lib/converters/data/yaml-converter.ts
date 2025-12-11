import Papa from "papaparse";
import yaml from "js-yaml";
import { XMLBuilder } from "fast-xml-parser";

export async function yamlToJson(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = yaml.load(text);
  onProgress?.(70);

  const json = JSON.stringify(data, null, 2);
  onProgress?.(100);

  return new Blob([json], { type: "application/json" });
}

export async function yamlToCsv(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = yaml.load(text);
  onProgress?.(50);

  let arrayData: object[];
  if (Array.isArray(data)) {
    arrayData = data;
  } else if (typeof data === "object" && data !== null) {
    arrayData = [data as object];
  } else {
    throw new Error("YAML must be an array or object to convert to CSV");
  }

  const csv = Papa.unparse(arrayData);
  onProgress?.(100);

  return new Blob([csv], { type: "text/csv" });
}

export async function yamlToXml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = yaml.load(text);
  onProgress?.(50);

  const builder = new XMLBuilder({
    ignoreAttributes: false,
    format: true,
    indentBy: "  ",
  });

  const wrappedData = { root: data };
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + builder.build(wrappedData);
  onProgress?.(100);

  return new Blob([xml], { type: "text/xml" });
}
