"use client";

import { ArrowRight, FileText, Image, Database, Music } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface QuickAction {
  from: string;
  to: string;
  category: "document" | "image" | "data" | "audio";
  icon: React.ReactNode;
}

const quickActions: QuickAction[] = [
  { from: "EPUB", to: "MD", category: "document", icon: <FileText className="w-4 h-4" /> },
  { from: "DOCX", to: "PDF", category: "document", icon: <FileText className="w-4 h-4" /> },
  { from: "PNG", to: "WebP", category: "image", icon: <Image className="w-4 h-4" /> },
  { from: "HEIC", to: "JPG", category: "image", icon: <Image className="w-4 h-4" /> },
  { from: "MP3", to: "WAV", category: "audio", icon: <Music className="w-4 h-4" /> },
  { from: "FLAC", to: "MP3", category: "audio", icon: <Music className="w-4 h-4" /> },
  { from: "JSON", to: "CSV", category: "data", icon: <Database className="w-4 h-4" /> },
  { from: "YAML", to: "JSON", category: "data", icon: <Database className="w-4 h-4" /> },
];

const categoryColors = {
  document: "hover:border-blue-500/50 hover:bg-blue-500/5",
  image: "hover:border-green-500/50 hover:bg-green-500/5",
  audio: "hover:border-orange-500/50 hover:bg-orange-500/5",
  data: "hover:border-purple-500/50 hover:bg-purple-500/5",
};

const categoryIconColors = {
  document: "text-blue-500",
  image: "text-green-500",
  audio: "text-orange-500",
  data: "text-purple-500",
};

interface QuickActionsProps {
  onActionClick?: (from: string, to: string) => void;
}

export function QuickActions({ onActionClick }: QuickActionsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Popular Conversions</h2>
        <span className="text-xs text-muted-foreground">Click to start</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map((action, index) => (
          <Card
            key={index}
            className={cn(
              "cursor-pointer transition-all duration-200 border-2 border-transparent",
              categoryColors[action.category]
            )}
            onClick={() => onActionClick?.(action.from, action.to)}
          >
            <CardContent className="p-3">
              <div className="flex items-center gap-2">
                <span className={cn("shrink-0", categoryIconColors[action.category])}>
                  {action.icon}
                </span>
                <div className="flex items-center gap-1.5 text-sm font-medium min-w-0">
                  <span className="truncate">{action.from}</span>
                  <ArrowRight className="w-3 h-3 shrink-0 text-muted-foreground" />
                  <span className="truncate">{action.to}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
