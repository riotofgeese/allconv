import Papa from "papaparse";
import yaml from "js-yaml";
import { XMLBuilder } from "fast-xml-parser";

export async function jsonToCsv(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = JSON.parse(text);
  onProgress?.(50);

  let arrayData: object[];
  if (Array.isArray(data)) {
    arrayData = data;
  } else if (typeof data === "object" && data !== null) {
    arrayData = [data];
  } else {
    throw new Error("JSON must be an array or object to convert to CSV");
  }

  const csv = Papa.unparse(arrayData);
  onProgress?.(100);

  return new Blob([csv], { type: "text/csv" });
}

export async function jsonToYaml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = JSON.parse(text);
  onProgress?.(50);

  const yamlStr = yaml.dump(data, {
    indent: 2,
    lineWidth: 120,
    noRefs: true,
  });
  onProgress?.(100);

  return new Blob([yamlStr], { type: "text/yaml" });
}

export async function jsonToXml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = JSON.parse(text);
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
