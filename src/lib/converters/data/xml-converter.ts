import Papa from "papaparse";
import yaml from "js-yaml";
import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
});

export async function xmlToJson(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = parser.parse(text);
  onProgress?.(70);

  const json = JSON.stringify(data, null, 2);
  onProgress?.(100);

  return new Blob([json], { type: "application/json" });
}

export async function xmlToCsv(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = parser.parse(text);
  onProgress?.(50);

  function flattenObject(obj: unknown, prefix = ""): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    if (typeof obj !== "object" || obj === null) {
      return { [prefix || "value"]: obj };
    }

    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      const newKey = prefix ? `${prefix}.${key}` : key;

      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          Object.assign(result, flattenObject(item, `${newKey}[${index}]`));
        });
      } else if (typeof value === "object" && value !== null) {
        Object.assign(result, flattenObject(value, newKey));
      } else {
        result[newKey] = value;
      }
    }

    return result;
  }

  let arrayData: object[];
  const rootKeys = Object.keys(data);
  const rootData = rootKeys.length === 1 ? data[rootKeys[0]] : data;

  if (Array.isArray(rootData)) {
    arrayData = rootData.map((item) => flattenObject(item));
  } else {
    arrayData = [flattenObject(rootData)];
  }

  const csv = Papa.unparse(arrayData);
  onProgress?.(100);

  return new Blob([csv], { type: "text/csv" });
}

export async function xmlToYaml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = parser.parse(text);
  onProgress?.(50);

  const yamlStr = yaml.dump(data, {
    indent: 2,
    lineWidth: 120,
    noRefs: true,
  });
  onProgress?.(100);

  return new Blob([yamlStr], { type: "text/yaml" });
}
