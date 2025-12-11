import Papa from "papaparse";
import yaml from "js-yaml";
import { XMLBuilder } from "fast-xml-parser";

export async function csvToJson(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const result = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  onProgress?.(70);

  const json = JSON.stringify(result.data, null, 2);
  onProgress?.(100);

  return new Blob([json], { type: "application/json" });
}

export async function csvToYaml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const result = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  onProgress?.(50);

  const yamlStr = yaml.dump(result.data, {
    indent: 2,
    lineWidth: 120,
    noRefs: true,
  });
  onProgress?.(100);

  return new Blob([yamlStr], { type: "text/yaml" });
}

export async function csvToXml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const result = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  onProgress?.(50);

  const builder = new XMLBuilder({
    ignoreAttributes: false,
    format: true,
    indentBy: "  ",
  });

  const wrappedData = { root: { row: result.data } };
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + builder.build(wrappedData);
  onProgress?.(100);

  return new Blob([xml], { type: "text/xml" });
}
