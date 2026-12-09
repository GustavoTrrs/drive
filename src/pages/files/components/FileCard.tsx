import { useState } from "react";
import type { DragEvent } from "react";
import {
  Download,
  File,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  Presentation,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FILE_DRAG_TYPE, fileKind, hasFileDrag } from "@/lib/fileFormat";

type FileCardProps = {
  type: "folder" | "file";
  name: string;
  meta: string;
  mime?: string;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onDownload?: () => void;
  draggable?: boolean;
  onDragStart?: (event: DragEvent<HTMLDivElement>) => void;
  onFileDrop?: (fileId: number) => void;
};

export function FileTypeIcon({
  mime,
  name,
  className = "size-10",
}: {
  mime: string;
  name: string;
  className?: string;
}) {
  const kind = fileKind(mime, name);

  switch (kind) {
    case "image":
      return <FileImage className={cn(className, "text-emerald-500")} />;
    case "pdf":
      return <FileText className={cn(className, "text-red-500")} />;
    case "doc":
      return <FileText className={cn(className, "text-blue-500")} />;
    case "sheet":
      return <FileSpreadsheet className={cn(className, "text-green-600")} />;
    case "slides":
      return <Presentation className={cn(className, "text-orange-500")} />;
    case "archive":
      return <FileArchive className={cn(className, "text-amber-500")} />;
    case "text":
      return <FileText className={cn(className, "text-slate-500")} />;
    default:
      return <File className={cn(className, "text-slate-400")} />;
  }
}

export function FileCard({
  type,
  name,
  meta,
  mime = "",
  selected,
  onSelect,
  onOpen,
  onDownload,
  draggable = false,
  onDragStart,
  onFileDrop,
}: FileCardProps) {
  const [fileOver, setFileOver] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${type === "folder" ? "Pasta" : "Arquivo"} ${name}`}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={(event) => {
        if (type !== "folder" || !onFileDrop || !hasFileDrag(event.dataTransfer)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        setFileOver(true);
      }}
      onDragLeave={() => setFileOver(false)}
      onDrop={(event) => {
        if (type !== "folder" || !onFileDrop || !hasFileDrag(event.dataTransfer)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        setFileOver(false);
        const fileId = Number(event.dataTransfer.getData(FILE_DRAG_TYPE));
        if (fileId) onFileDrop(fileId);
      }}
      onClick={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center gap-2 rounded-admin border bg-white p-4 text-center shadow-card outline-none transition-all dark:bg-admin-surface",
        "hover:-translate-y-0.5 hover:border-brand-blue/60 hover:shadow-card-hover dark:hover:border-brand-electric/50",
        "focus-visible:border-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue/30",
        selected
          ? "border-brand-blue ring-2 ring-brand-blue/25 dark:border-brand-electric dark:ring-brand-electric/25"
          : "border-brand-blue-100 dark:border-admin-border",
        fileOver &&
          "border-brand-blue ring-2 ring-brand-blue/40 dark:border-brand-electric dark:ring-brand-electric/40"
      )}
    >
      <div className="relative flex h-14 items-center justify-center">
        {type === "folder" ? (
          <Folder className="size-11 fill-brand-blue/15 text-brand-blue dark:fill-brand-electric/15 dark:text-brand-electric" />
        ) : (
          <FileTypeIcon mime={mime} name={name} />
        )}

        {onDownload && (
          <button
            type="button"
            title="Baixar arquivo"
            aria-label={`Baixar ${name}`}
            onClick={(event) => {
              event.stopPropagation();
              onDownload();
            }}
            className="absolute -right-4 -top-1 flex size-7 items-center justify-center rounded-full border border-brand-blue-100 bg-white text-brand-950/60 opacity-0 shadow-sm transition-opacity hover:text-brand-blue focus-visible:opacity-100 group-hover:opacity-100 dark:border-admin-border dark:bg-admin-surface dark:text-white/60 dark:hover:text-brand-200"
          >
            <Download className="size-3.5" />
          </button>
        )}
      </div>

      <span className="line-clamp-2 w-full break-all text-xs font-medium leading-4 text-brand-950 dark:text-white">
        {name}
      </span>
      <span className="max-w-full truncate text-[11px] text-brand-950/50 dark:text-white/50">
        {meta}
      </span>
    </div>
  );
}
