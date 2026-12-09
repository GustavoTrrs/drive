import { ChevronRight, Download, Folder, FolderOpen, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatFileDate, formatFileSize } from "@/lib/fileFormat";
import type { DriveItem } from "@/services/googleDrive.service";
import { FileTypeIcon } from "@/pages/files/components/FileCard";

type Props = {
  items: DriveItem[];
  loading: boolean;
  selectedId: string | null;
  canDownload: boolean;
  showPath?: boolean;
  emptyTitle: string;
  emptyDescription: string;
  searching?: boolean;
  onSelect: (item: DriveItem) => void;
  onOpen: (item: DriveItem) => void;
  onDownload: (item: DriveItem) => void;
};

const rowGrid =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:grid-cols-[minmax(0,1fr)_90px_110px_140px_40px]";

export function DriveItemList({
  items,
  loading,
  selectedId,
  canDownload,
  showPath = false,
  emptyTitle,
  emptyDescription,
  searching = false,
  onSelect,
  onOpen,
  onDownload,
}: Props) {
  if (loading) {
    return (
      <div
        aria-busy="true"
        className="overflow-hidden rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse border-b border-brand-blue-50 last:border-b-0 dark:border-admin-border/60"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 px-6 py-16 text-center dark:border-admin-border dark:bg-admin-surface/60">
        <span className="mx-auto flex size-14 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
          {searching ? <SearchX className="size-7" /> : <FolderOpen className="size-7" />}
        </span>
        <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
          {emptyTitle}
        </p>
        <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div
      role="listbox"
      aria-label="Arquivos e pastas"
      className="overflow-hidden rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface"
    >
      <div
        className={cn(
          rowGrid,
          "border-b border-brand-blue-100 bg-brand-blue-50/40 py-2 text-[10px] font-semibold uppercase tracking-wider text-brand-950/50 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white/50"
        )}
      >
        <span>Nome</span>
        <span className="hidden sm:block">Tamanho</span>
        <span className="hidden sm:block">Modificado</span>
        <span className="hidden sm:block">Enviado por</span>
        <span />
      </div>

      {items.map((item) => {
        const selected = item.id === selectedId;
        return (
          <div
            key={item.id}
            role="option"
            aria-selected={selected}
            tabIndex={0}
            onClick={() => onSelect(item)}
            onDoubleClick={() => onOpen(item)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onOpen(item);
              } else if (event.key === " ") {
                event.preventDefault();
                onSelect(item);
              }
            }}
            className={cn(
              rowGrid,
              "cursor-pointer border-b border-brand-blue-50 py-2.5 text-sm outline-none transition-colors last:border-b-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-blue/40 dark:border-admin-border/60",
              selected
                ? "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
                : "text-brand-950/85 hover:bg-brand-blue-50/60 dark:text-white/85 dark:hover:bg-admin-surface-hover"
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              {item.folder ? (
                <Folder className="size-5 shrink-0 fill-brand-blue/10 text-brand-blue dark:fill-brand-electric/10 dark:text-brand-electric" />
              ) : (
                <FileTypeIcon mime={item.mimeType} name={item.name} className="size-5 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="truncate font-medium" title={item.name}>
                  {item.name}
                </p>
                {showPath && item.path && (
                  <p className="truncate text-[11px] text-brand-950/50 dark:text-white/50">
                    Google Drive{item.path === "/" ? "" : item.path}
                  </p>
                )}
                <p className="text-[11px] text-brand-950/50 dark:text-white/50 sm:hidden">
                  {item.folder ? "Pasta" : formatFileSize(item.size ?? 0)} ·{" "}
                  {formatFileDate(item.updatedAt ?? item.createdAt)}
                </p>
              </div>
            </div>

            <span className="hidden text-xs text-brand-950/55 dark:text-white/55 sm:block">
              {item.folder ? "—" : formatFileSize(item.size ?? 0)}
            </span>
            <span className="hidden text-xs text-brand-950/45 dark:text-white/45 sm:block">
              {formatFileDate(item.updatedAt ?? item.createdAt)}
            </span>
            <span className="hidden truncate text-xs text-brand-950/55 dark:text-white/55 sm:block">
              {item.createdByName ?? "—"}
            </span>

            {item.folder ? (
              <ChevronRight className="size-4 justify-self-end text-brand-950/35 dark:text-white/35" />
            ) : canDownload ? (
              <button
                type="button"
                title="Baixar arquivo"
                aria-label={`Baixar ${item.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onDownload(item);
                }}
                className="flex size-8 items-center justify-center justify-self-end rounded-admin text-brand-950/60 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/60 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
              >
                <Download className="size-4" />
              </button>
            ) : (
              <span />
            )}
          </div>
        );
      })}
    </div>
  );
}
