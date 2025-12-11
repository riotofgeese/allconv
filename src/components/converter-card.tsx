"use client";

import { useEffect, useState } from "react";
import { X, Download, AlertCircle, CheckCircle2, Loader2, FileIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FormatSelector } from "./format-selector";
import {
  ConversionFile,
  SupportedFormat,
  formatFileSize,
  getAvailableTargets,
  FORMAT_LABELS,
  CATEGORY_COLORS,
} from "@/types/converter";
import { downloadBlob, getOutputFilename } from "@/lib/utils/download";
import { cn } from "@/lib/utils";

interface ConverterCardProps {
  file: ConversionFile;
  onRemove: (id: string) => void;
  onConvert: (id: string, targetFormat: SupportedFormat) => void;
  onTargetChange: (id: string, targetFormat: SupportedFormat) => void;
}

export function ConverterCard({ file, onRemove, onConvert, onTargetChange }: ConverterCardProps) {
  const [availableTargets, setAvailableTargets] = useState<SupportedFormat[]>([]);

  useEffect(() => {
    const targets = getAvailableTargets(file.type);
    setAvailableTargets(targets);
    if (targets.length > 0 && !file.targetFormat) {
      onTargetChange(file.id, targets[0]);
    }
  }, [file.type, file.id, file.targetFormat, onTargetChange]);

  const handleDownload = () => {
    if (file.result && file.targetFormat) {
      const filename = getOutputFilename(file.name, file.targetFormat, file.result);
      downloadBlob(file.result, filename);
    }
  };

  const isConverting = file.status === "converting";
  const isCompleted = file.status === "completed";
  const isError = file.status === "error";

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-200",
        isConverting && "ring-2 ring-primary/50",
        isCompleted && "ring-2 ring-green-500/50",
        isError && "ring-2 ring-destructive/50"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="p-2 rounded-lg bg-muted">
              <FileIcon className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium truncate" title={file.name}>
                  {file.name}
                </p>
                <Badge variant="secondary" className={cn("text-xs shrink-0", CATEGORY_COLORS[file.category])}>
                  {FORMAT_LABELS[file.type]}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => onRemove(file.id)}
            disabled={isConverting}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="mt-4 space-y-4">
          <FormatSelector
            availableFormats={availableTargets}
            selectedFormat={file.targetFormat}
            onSelect={(format) => onTargetChange(file.id, format)}
            disabled={isConverting || isCompleted}
            sourceFormat={file.type}
          />

          {isConverting && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Converting...</span>
              </div>
              <Progress value={file.progress} className="h-2" />
            </div>
          )}

          {isCompleted && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Conversion complete!</span>
              </div>
              <Button size="sm" onClick={handleDownload} className="gap-2">
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          )}

          {isError && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span>{file.error || "Conversion failed"}</span>
            </div>
          )}

          {!isConverting && !isCompleted && !isError && file.targetFormat && (
            <Button
              onClick={() => file.targetFormat && onConvert(file.id, file.targetFormat)}
              className="w-full"
            >
              Convert to {FORMAT_LABELS[file.targetFormat]}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
