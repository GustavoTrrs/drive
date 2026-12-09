import { useMemo, useState } from "react";
import type { DragEvent } from "react";
import { Tree, type NodeRendererProps } from "react-arborist";
import { ChevronRight, Folder, FolderOpen } from "lucide-react";
import { HTML5Backend } from "react-dnd-html5-backend";
import { cn } from "@/lib/utils";
import { FILE_DRAG_TYPE, hasFileDrag } from "@/lib/fileFormat";
import type { FileFolder } from "@/services/files.service";

export type FolderTreeNode = {
  id: string;
  name: string;
  parentId: number | null;
  totalArquivos: number;
  sistema: boolean;
  podeGerenciar: boolean;
  podeExcluir: boolean;
  podeGerenciarConteudo: boolean;
  podeExcluirConteudo: boolean;
  children: FolderTreeNode[];
};

type FolderTreeProps = {
  folders: FileFolder[];
  selectedFolderId: number | null;
  canManage: boolean;
  canManageGeneral: boolean;
  rootLabel?: string;
  rootFolderId?: number | null;
  canManageRoot?: boolean;
  onSelect: (folderId: number | null) => void;
  onMove: (folderId: number, parentId: number | null) => void;
  onRename: (folderId: number, nome: string) => void;
  onFileDrop: (fileId: number, folderId: number | null) => void;
};

function mapFolders(folders: FileFolder[]): FolderTreeNode[] {
  return folders.map((folder) => ({
    id: String(folder.id),
    name: folder.nome,
    parentId: folder.parentId ?? null,
    totalArquivos: folder.totalArquivos,
    sistema: folder.sistema,
    podeGerenciar: folder.podeGerenciar,
    podeExcluir: folder.podeExcluir,
    podeGerenciarConteudo: folder.podeGerenciarConteudo,
    podeExcluirConteudo: folder.podeExcluirConteudo,
    children: mapFolders(folder.children ?? []),
  }));
}

function FolderRow({
  node,
  style,
  dragHandle,
}: NodeRendererProps<FolderTreeNode>) {
  const canToggle = node.isInternal;
  const isRoot = node.data.id === "root";

  return (
    <div
      ref={dragHandle}
      style={style}
      data-folder-id={node.data.id}
      data-can-manage-content={node.data.podeGerenciarConteudo ? "true" : "false"}
      onClick={(event) => {
        event.stopPropagation();
        node.select();
      }}
      className={cn(
        "group flex cursor-pointer select-none items-center gap-1 rounded-md pr-2 text-sm transition-colors",
        node.isSelected
          ? "bg-brand-blue-50 font-medium text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
          : "text-brand-950/80 hover:bg-brand-blue-50/70 dark:text-white/85 dark:hover:bg-admin-surface-hover",
        node.isDragging && "opacity-50",
        node.willReceiveDrop && "ring-1 ring-inset ring-brand-blue dark:ring-brand-electric"
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={node.isOpen ? "Recolher pasta" : "Expandir pasta"}
        onClick={(event) => {
          event.stopPropagation();
          if (canToggle) node.toggle();
        }}
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded text-brand-950/50 dark:text-white/50",
          canToggle ? "hover:bg-black/5 dark:hover:bg-white/10" : "invisible"
        )}
      >
        <ChevronRight
          className={cn("size-3.5 transition-transform", node.isOpen && "rotate-90")}
        />
      </button>

      {node.isOpen && canToggle ? (
        <FolderOpen className="size-4 shrink-0 text-brand-blue dark:text-brand-electric" />
      ) : (
        <Folder className="size-4 shrink-0 text-brand-blue/80 dark:text-brand-300" />
      )}

      <span className="min-w-0 flex-1 truncate py-1.5">
        {node.data.name}
      </span>

      {!isRoot && node.data.totalArquivos > 0 && (
        <span className="shrink-0 rounded-full bg-brand-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
          {node.data.totalArquivos}
        </span>
      )}
    </div>
  );
}

export function FolderTree({
  folders,
  selectedFolderId,
  canManage,
  canManageGeneral,
  rootLabel = "Arquivos",
  rootFolderId = null,
  canManageRoot = false,
  onSelect,
  onMove,
  onRename,
  onFileDrop,
}: FolderTreeProps) {
  const [fileOver, setFileOver] = useState(false);

  const data = useMemo<FolderTreeNode[]>(
    () => [
      {
        id: "root",
        name: rootLabel,
        parentId: null,
        totalArquivos: 0,
        sistema: false,
        podeGerenciar: false,
        podeExcluir: false,
        podeGerenciarConteudo: false,
        podeExcluirConteudo: false,
        children: mapFolders(folders),
      },
    ],
    [folders, rootLabel]
  );

  const selectedId =
    rootFolderId && selectedFolderId === rootFolderId
      ? "root"
      : selectedFolderId
        ? String(selectedFolderId)
        : "root";

  return (
    <div
      onDragOver={(event) => {
        if (!hasFileDrag(event.dataTransfer)) return;
        event.preventDefault();
        event.stopPropagation();
        setFileOver(true);
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setFileOver(false);
      }}
      onDrop={(event: DragEvent<HTMLDivElement>) => {
        if (!hasFileDrag(event.dataTransfer)) return;
        event.preventDefault();
        event.stopPropagation();
        setFileOver(false);

        const target = (event.target as HTMLElement).closest<HTMLElement>(
          "[data-folder-id]"
        );
        const rawId = target?.dataset.folderId;
        const isRootTarget = !rawId || rawId === "root";
        const canManageTarget = isRootTarget
          ? rootFolderId
            ? canManageRoot
            : canManageGeneral
          : target?.dataset.canManageContent === "true";
        if (!canManageTarget) return;

        const folderId = isRootTarget
          ? rootFolderId
          : Number(rawId);
        const fileId = Number(event.dataTransfer.getData(FILE_DRAG_TYPE));
        if (fileId) onFileDrop(fileId, folderId);
      }}
      className={cn(
        "rounded-admin border border-brand-blue-100 bg-white p-2 shadow-card transition-shadow dark:border-admin-border dark:bg-admin-surface",
        fileOver && "ring-2 ring-brand-blue/40 dark:ring-brand-electric/40"
      )}
    >
      <Tree<FolderTreeNode>
        data={data}
        openByDefault
        rowHeight={34}
        indent={16}
        height={520}
        width="100%"
        dndBackend={HTML5Backend}
        selection={selectedId}
        disableDrag={(item) => !item.podeGerenciar}
        disableEdit={(item) => !item.podeGerenciar}
        disableDrop={({ parentNode }) =>
          parentNode.data.id === "root"
            ? rootFolderId
              ? !canManageRoot
              : !canManageGeneral
            : !parentNode.data.podeGerenciarConteudo
        }
        onSelect={(nodes) => {
          const node = nodes[0];
          if (!node) return;
          if (node.data.id === "root") {
            onSelect(rootFolderId);
            return;
          }
          onSelect(Number(node.data.id));
        }}
        onMove={async ({ dragIds, parentId }) => {
          const destination =
            parentId === "root"
              ? rootFolderId
              : parentId
                ? Number(parentId)
                : null;
          for (const id of dragIds) {
            if (id === "root") continue;
            onMove(Number(id), destination);
          }
        }}
        onRename={async ({ id, name }) => {
          if (id === "root") return;
          onRename(Number(id), name);
        }}
      >
        {FolderRow}
      </Tree>

      {canManage && (
        <p className="px-2 pb-1 pt-2 text-[11px] text-brand-950/50 dark:text-white/50">
          Arraste uma pasta para movê-la. As ações de renomear e excluir ficam no painel.
        </p>
      )}
    </div>
  );
}
