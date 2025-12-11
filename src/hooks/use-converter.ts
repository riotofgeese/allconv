"use client";

import { useCallback, useState } from "react";
import {
  ConversionFile,
  SupportedFormat,
  getFileExtension,
  getFileCategory,
  generateId,
  ACCEPTED_MIME_TYPES,
} from "@/types/converter";
import { convert } from "@/lib/converters";

export function useConverter() {
  const [files, setFiles] = useState<ConversionFile[]>([]);

  const addFiles = useCallback((newFiles: File[]) => {
    const conversionFiles: ConversionFile[] = newFiles.map((file) => {
      let extension = getFileExtension(file.name) as SupportedFormat;

      if (!extension && file.type) {
        extension = ACCEPTED_MIME_TYPES[file.type];
      }

      return {
        id: generateId(),
        file,
        name: file.name,
        size: file.size,
        type: extension,
        category: getFileCategory(extension),
        status: "pending",
        progress: 0,
      };
    });

    setFiles((prev) => [...prev, ...conversionFiles]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const setTargetFormat = useCallback((id: string, targetFormat: SupportedFormat) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, targetFormat, status: "pending", progress: 0, result: undefined, error: undefined }
          : f
      )
    );
  }, []);

  const convertFile = useCallback(async (id: string, targetFormat: SupportedFormat) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, status: "converting", progress: 0, targetFormat, error: undefined }
          : f
      )
    );

    const file = files.find((f) => f.id === id);
    if (!file) return;

    try {
      const result = await convert(file.file, file.type, targetFormat, (progress) => {
        setFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress } : f))
        );
      });

      setFiles((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, status: "completed", progress: 100, result } : f
        )
      );
    } catch (error) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                status: "error",
                progress: 0,
                error: error instanceof Error ? error.message : "Conversion failed",
              }
            : f
        )
      );
    }
  }, [files]);

  const convertAll = useCallback(async () => {
    const pendingFiles = files.filter(
      (f) => f.status === "pending" && f.targetFormat
    );

    for (const file of pendingFiles) {
      if (file.targetFormat) {
        await convertFile(file.id, file.targetFormat);
      }
    }
  }, [files, convertFile]);

  const clearCompleted = useCallback(() => {
    setFiles((prev) => prev.filter((f) => f.status !== "completed"));
  }, []);

  const clearAll = useCallback(() => {
    setFiles([]);
  }, []);

  return {
    files,
    addFiles,
    removeFile,
    setTargetFormat,
    convertFile,
    convertAll,
    clearCompleted,
    clearAll,
  };
}
