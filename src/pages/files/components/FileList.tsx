import { useState } from "react";
import type { DragEvent } from "react";
import { ChevronRight, Download, Folder, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  FILE_DRAG_TYPE,
  formatFileDate,
  formatFileSize,
  hasFileDrag,
} from "@/lib/fileFormat";
import type { FileAsset, FileFolder, FolderItems } from "@/services/files.service";
import { FileTypeIcon } from "./FileCard";

type SelectedItem = { type: "folder" | "file"; id: number } | null;

type FileListProps = {
  items: FolderItems | undefined;
  loading: boolean;
  canManage: boolean;
  selected: SelectedItem;
  onSelect: (item: { type: "folder" | "file"; id: number }) => void;
  onOpenFolder: (id: number) => void;
  onOpenFile: (file: FileAsset) => void;
  onDownloadFile: (file: FileAsset) => void;
  onFileDrop: (fileId: number, folderId: number) => void;
  onFileDragStart: (event: DragEvent<HTMLDivElement>, file: FileAsset) => void;
};

const rowGrid =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:grid-cols-[minmax(0,1fr)_100px_130px_40px]";

function FolderRow({
  folder,
  selected,
  onSelect,
  onOpen,
  onFileDrop,
}: {
  folder: FileFolder;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onFileDrop: (fileId: number) => void;
}) {
  const [fileOver, setFileOver] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Pasta ${folder.nome}`}
      onClick={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onOpen();
        }
      }}
      onDragOver={(event) => {
        if (!hasFileDrag(event.dataTransfer)) return;
        event.preventDefault();
        event.stopPropagation();
        setFileOver(true);
      }}
      onDragLeave={() => setFileOver(false)}
      onDrop={(event) => {
        if (!hasFileDrag(event.dataTransfer)) return;
        event.preventDefault();
        event.stopPropagation();
        setFileOver(false);
        const fileId = Number(event.dataTransfer.getData(FILE_DRAG_TYPE));
        if (fileId) onFileDrop(fileId);
      }}
      className={cn(
        rowGrid,
        "cursor-pointer border-b border-brand-blue-50 py-2.5 text-sm outline-none transition-colors last:border-b-0 dark:border-admin-border/60",
        selected
          ? "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
          : "text-brand-950/85 hover:bg-brand-blue-50/60 dark:text-white/85 dark:hover:bg-admin-surface-hover",
        fileOver &&
          "bg-brand-blue-50 ring-2 ring-inset ring-brand-blue/40 dark:bg-brand-electric/15 dark:ring-brand-electric/40"
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {fileOver ? (
          <FolderOpen className="size-5 shrink-0 text-brand-blue dark:text-brand-electric" />
        ) : (
          <Folder className="size-5 shrink-0 fill-brand-blue/10 text-brand-blue dark:fill-brand-electric/10 dark:text-brand-electric" />
        )}
        <div className="min-w-0">
          <p className="truncate font-medium">{folder.nome}</p>
          <p className="text-[11px] text-brand-950/50 dark:text-white/50 sm:hidden">
            {folder.totalArquivos === 1
              ? "1 arquivo"
              : `${folder.totalArquivos} arquivos`}
          </p>
        </div>
      </div>

      <span className="hidden truncate text-xs text-brand-950/55 dark:text-white/55 sm:block">
        {folder.totalArquivos === 1
          ? "1 arquivo"
          : `${folder.totalArquivos} arquivos`}
      </span>
      <span className="hidden text-xs text-brand-950/45 dark:text-white/45 sm:block">
        —
      </span>
      <ChevronRight className="size-4 justify-self-end text-brand-950/35 dark:text-white/35" />
    </div>
  );
}

export function FileList({
  items,
  loading,
  canManage,
  selected,
  onSelect,
  onOpenFolder,
  onOpenFile,
  onDownloadFile,
  onFileDrop,
  onFileDragStart,
}: FileListProps) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse border-b border-brand-blue-50 last:border-b-0 dark:border-admin-border/60"
          />
        ))}
      </div>
    );
  }

  const folders = items?.folders ?? [];
  const files = items?.files ?? [];

  if (folders.length === 0 && files.length === 0) {
    return (
      <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 px-6 py-16 text-center dark:border-admin-border dark:bg-admin-surface/60">
        <span className="mx-auto flex size-14 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
          <FolderOpen className="size-7" />
        </span>
        <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
          Pasta vazia
        </p>
        <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">
          Envie arquivos ou crie uma subpasta para começar.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div
        className={cn(
          rowGrid,
          "border-b border-brand-blue-100 bg-brand-blue-50/40 py-2 text-[10px] font-semibold uppercase tracking-wider text-brand-950/50 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white/50"
        )}
      >
        <span>Nome</span>
        <span className="hidden sm:block">Tamanho</span>
        <span className="hidden sm:block">Atualizado</span>
        <span />
      </div>

      {folders.map((folder) => (
        <FolderRow
          key={`folder-${folder.id}`}
          folder={folder}
          selected={selected?.type === "folder" && selected.id === folder.id}
          onSelect={() => onSelect({ type: "folder", id: folder.id })}
          onOpen={() => onOpenFolder(folder.id)}
          onFileDrop={(fileId) => onFileDrop(fileId, folder.id)}
        />
      ))}

      {files.map((file) => {
        const isSelected =
          selected?.type === "file" && selected.id === file.id;

        return (
          <div
            key={`file-${file.id}`}
            role="button"
            tabIndex={0}
            aria-label={`Arquivo ${file.nomeExibicao}`}
            draggable={canManage}
            onDragStart={(event) => onFileDragStart(event, file)}
            onClick={() => onSelect({ type: "file", id: file.id })}
            onDoubleClick={() => onOpenFile(file)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onOpenFile(file);
              }
            }}
            className={cn(
              rowGrid,
              "cursor-pointer border-b border-brand-blue-50 py-2.5 text-sm outline-none transition-colors last:border-b-0 dark:border-admin-border/60",
              isSelected
                ? "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
                : "text-brand-950/85 hover:bg-brand-blue-50/60 dark:text-white/85 dark:hover:bg-admin-surface-hover"
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <FileTypeIcon
                mime={file.mime}
                name={file.nomeExibicao}
                className="size-5 shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate font-medium">{file.nomeExibicao}</p>
                <p className="text-[11px] text-brand-950/50 dark:text-white/50 sm:hidden">
                  {formatFileSize(file.tamanho)} ·{" "}
                  {formatFileDate(file.updatedAt ?? file.createdAt)}
                </p>
              </div>
            </div>

            <span className="hidden text-xs text-brand-950/55 dark:text-white/55 sm:block">
              {formatFileSize(file.tamanho)}
            </span>
            <span className="hidden text-xs text-brand-950/45 dark:text-white/45 sm:block">
              {formatFileDate(file.updatedAt ?? file.createdAt)}
            </span>

            <button
              type="button"
              title="Baixar arquivo"
              aria-label={`Baixar ${file.nomeExibicao}`}
              onClick={(event) => {
                event.stopPropagation();
                onDownloadFile(file);
              }}
              className="flex size-8 items-center justify-center justify-self-end rounded-admin text-brand-950/60 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/60 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
            >
              <Download className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
