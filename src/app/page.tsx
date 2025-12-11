"use client";

import { Header } from "@/components/header";
import { Dropzone } from "@/components/dropzone";
import { ConverterCard } from "@/components/converter-card";
import { QuickActions } from "@/components/quick-actions";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useConverter } from "@/hooks/use-converter";
import { toast } from "sonner";
import { Trash2, PlayCircle, CheckCircle2 } from "lucide-react";

export default function Home() {
  const {
    files,
    addFiles,
    removeFile,
    setTargetFormat,
    convertFile,
    convertAll,
    clearCompleted,
    clearAll,
  } = useConverter();

  const pendingCount = files.filter((f) => f.status === "pending" && f.targetFormat).length;
  const completedCount = files.filter((f) => f.status === "completed").length;
  const convertingCount = files.filter((f) => f.status === "converting").length;

  const handleFilesAdded = (newFiles: File[]) => {
    addFiles(newFiles);
    toast.success(`Added ${newFiles.length} file${newFiles.length > 1 ? "s" : ""}`);
  };

  const handleConvertAll = async () => {
    if (pendingCount === 0) return;
    toast.info(`Starting conversion of ${pendingCount} file${pendingCount > 1 ? "s" : ""}...`);
    await convertAll();
    toast.success("All conversions complete!");
  };

  const handleQuickAction = (from: string, to: string) => {
    toast.info(`Drop a ${from} file to convert it to ${to}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">
              Convert files instantly
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              All processing happens in your browser. Your files never leave your device.
            </p>
          </div>

          <Dropzone onFilesAdded={handleFilesAdded} disabled={convertingCount > 0} />

          {files.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Files ({files.length})
                </h3>
                <div className="flex items-center gap-2">
                  {completedCount > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearCompleted}
                      className="gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Clear completed ({completedCount})
                    </Button>
                  )}
                  {pendingCount > 0 && (
                    <Button
                      size="sm"
                      onClick={handleConvertAll}
                      disabled={convertingCount > 0}
                      className="gap-2"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Convert all ({pendingCount})
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAll}
                    disabled={convertingCount > 0}
                    className="gap-2 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear all
                  </Button>
                </div>
              </div>

              <div className="grid gap-4">
                {files.map((file) => (
                  <ConverterCard
                    key={file.id}
                    file={file}
                    onRemove={removeFile}
                    onConvert={convertFile}
                    onTargetChange={setTargetFormat}
                  />
                ))}
              </div>
            </div>
          )}

          {files.length === 0 && (
            <>
              <Separator />
              <QuickActions onActionClick={handleQuickAction} />
            </>
          )}

          <div className="text-center pt-8">
            <p className="text-xs text-muted-foreground">
              Supports 28+ formats: Documents (EPUB, DOCX, PDF, RTF, MD, HTML), Images (PNG, JPG, WebP, GIF, SVG, ICO),
              Audio (MP3, WAV, FLAC, OGG, AAC, M4A), and Data (JSON, CSV, YAML, XML, TOML)
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Built with Next.js, shadcn/ui, and client-side conversion libraries.
            <br />
            Your files are processed locally and never uploaded to any server.
          </p>
        </div>
      </footer>
    </div>
  );
}
