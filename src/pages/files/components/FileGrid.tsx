import type { DragEvent } from "react";
import { FolderOpen } from "lucide-react";
import { FileCard } from "./FileCard";
import { formatFileSize } from "@/lib/fileFormat";
import type { FileAsset, FolderItems } from "@/services/files.service";

type SelectedItem = { type: "folder" | "file"; id: number } | null;

type FileGridProps = {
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

export function FileGrid({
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
}: FileGridProps) {
  if (loading) {
    return (
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
        aria-busy="true"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
          />
        ))}
      </div>
    );
  }

  const folders = items?.folders ?? [];
  const files = items?.files ?? [];
  const isEmpty = folders.length === 0 && files.length === 0;

  if (isEmpty) {
    return (
      <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 px-6 py-16 text-center dark:border-admin-border dark:bg-admin-surface/60">
        <span className="mx-auto flex size-14 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
          <FolderOpen className="size-7" />
        </span>
        <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
          Pasta vazia
        </p>
        <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">
          {canManage
            ? "Envie arquivos ou crie uma subpasta para começar."
            : "Nenhum arquivo nesta pasta."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {folders.map((folder) => (
        <FileCard
          key={`folder-${folder.id}`}
          type="folder"
          name={folder.nome}
          meta={
            folder.totalArquivos === 1
              ? "1 arquivo"
              : `${folder.totalArquivos} arquivos`
          }
          selected={selected?.type === "folder" && selected.id === folder.id}
          onSelect={() => onSelect({ type: "folder", id: folder.id })}
          onOpen={() => onOpenFolder(folder.id)}
          onFileDrop={(fileId) => onFileDrop(fileId, folder.id)}
        />
      ))}

      {files.map((file) => (
        <FileCard
          key={`file-${file.id}`}
          type="file"
          name={file.nomeExibicao}
          mime={file.mime}
          meta={formatFileSize(file.tamanho)}
          selected={selected?.type === "file" && selected.id === file.id}
          onSelect={() => onSelect({ type: "file", id: file.id })}
          onOpen={() => onOpenFile(file)}
          onDownload={() => onDownloadFile(file)}
          draggable={canManage}
          onDragStart={(event) => onFileDragStart(event, file)}
        />
      ))}
    </div>
  );
}
