import TOML from "@iarna/toml";
import YAML from "js-yaml";

export async function tomlToJson(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = TOML.parse(text);
  onProgress?.(70);

  const json = JSON.stringify(data, null, 2);
  onProgress?.(100);

  return new Blob([json], { type: "application/json" });
}

export async function tomlToYaml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = TOML.parse(text);
  onProgress?.(60);

  const yaml = YAML.dump(data);
  onProgress?.(100);

  return new Blob([yaml], { type: "text/yaml" });
}

export async function jsonToToml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = JSON.parse(text);
  onProgress?.(60);

  const toml = TOML.stringify(data as TOML.JsonMap);
  onProgress?.(100);

  return new Blob([toml], { type: "application/toml" });
}

export async function yamlToToml(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(10);
  const text = await file.text();
  onProgress?.(30);

  const data = YAML.load(text) as TOML.JsonMap;
  onProgress?.(60);

  const toml = TOML.stringify(data);
  onProgress?.(100);

  return new Blob([toml], { type: "application/toml" });
}
