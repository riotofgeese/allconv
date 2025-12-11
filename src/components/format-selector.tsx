"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SupportedFormat, FORMAT_LABELS } from "@/types/converter";

interface FormatSelectorProps {
  availableFormats: SupportedFormat[];
  selectedFormat: SupportedFormat | undefined;
  onSelect: (format: SupportedFormat) => void;
  disabled?: boolean;
  sourceFormat?: SupportedFormat;
}

function getLabel(format: SupportedFormat, sourceFormat?: SupportedFormat): string {
  if (sourceFormat === "pdf" && format === "png") {
    return "Images (PNG)";
  }
  return FORMAT_LABELS[format];
}

export function FormatSelector({
  availableFormats,
  selectedFormat,
  onSelect,
  disabled,
  sourceFormat,
}: FormatSelectorProps) {
  if (availableFormats.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No conversions available for this format</p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <span className="text-sm text-muted-foreground self-center mr-1">Convert to:</span>
      {availableFormats.map((format) => (
        <Button
          key={format}
          size="sm"
          variant={selectedFormat === format ? "default" : "outline"}
          onClick={() => onSelect(format)}
          disabled={disabled}
          className={cn(
            "h-8 px-3 text-xs font-medium transition-all",
            selectedFormat === format && "ring-2 ring-offset-2 ring-primary"
          )}
        >
          {getLabel(format, sourceFormat)}
        </Button>
      ))}
    </div>
  );
}
