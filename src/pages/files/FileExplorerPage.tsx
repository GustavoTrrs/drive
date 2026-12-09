import { useMemo, useRef, useState } from "react";
import type { DragEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, FolderOpen, Images, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useCreateFolder,
  useDeleteFile,
  useDeleteFolder,
  useFileSearch,
  useFileTree,
  useFolderBreadcrumb,
  useFolderItems,
  useMoveFile,
  useMoveFolder,
  useRenameFile,
  useRenameFolder,
  useStorageUsage,
  useUploadFiles,
} from "@/hooks/useFiles";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  FILE_DRAG_TYPE,
  formatFileSize,
  hasFileDrag,
  isPreviewable,
} from "@/lib/fileFormat";
import {
  downloadFile,
  type FileAsset,
  type FileFolder,
} from "@/services/files.service";
import { FileBreadcrumb } from "./components/FileBreadcrumb";
import { FileGrid } from "./components/FileGrid";
import { FileList } from "./components/FileList";
import { FilePreviewModal } from "./components/FilePreviewModal";
import { FilesGallerySection } from "./components/FilesGallerySection";
import { FileToolbar } from "./components/FileToolbar";
import { FileTypeIcon } from "./components/FileCard";
import { FolderTree } from "./components/FolderTree";
import { MoveDialog, type MoveTarget } from "./components/MoveDialog";
import { NameDialog } from "./components/NameDialog";

type Selected = { type: "folder" | "file"; id: number } | null;

type NameTarget =
  | { mode: "create"; parentId: number | null }
  | { mode: "rename-folder"; id: number; nome: string }
  | { mode: "rename-file"; id: number; nome: string }
  | null;

type MoveTargetState = {
  type: "folder" | "file";
  id: number;
  nome: string;
  currentFolderId: number | null;
  excludedIds: number[];
} | null;

type DeleteTarget = {
  type: "folder" | "file";
  id: number;
  nome: string;
} | null;

function errorMessage(error: unknown, fallback: string) {
  return toAppErrorDetails(error, fallback).message;
}

function findFolder(folders: FileFolder[], id: number): FileFolder | null {
  for (const folder of folders) {
    if (folder.id === id) return folder;
    const found = findFolder(folder.children ?? [], id);
    if (found) return found;
  }
  return null;
}

function descendantIds(folder: FileFolder): number[] {
  const ids: number[] = [folder.id];
  for (const child of folder.children ?? []) {
    ids.push(...descendantIds(child));
  }
  return ids;
}

function flattenFolders(
  folders: FileFolder[],
  depth = 0,
  result: MoveTarget[] = []
): MoveTarget[] {
  for (const folder of folders) {
    result.push({ id: folder.id, nome: folder.nome, depth });
    flattenFolders(folder.children ?? [], depth + 1, result);
  }
  return result;
}

const SCOPED_ROOTS: Record<string, { label: string; description: string }> = {
  PEOPLE_ROOT: {
    label: "Gestão de Pessoas",
    description:
      "Documentos e processos da diretoria de Gestão de Pessoas, em um só lugar.",
  },
  FINANCEIRO_ROOT: {
    label: "Financeiro",
    description:
      "Contratos, modelos e documentos da diretoria Financeira, em um só lugar.",
  },
};

function findFolderByKey(
  folders: FileFolder[],
  chave: string
): FileFolder | null {
  for (const folder of folders) {
    if (folder.chaveSistema === chave) return folder;
    const found = findFolderByKey(folder.children ?? [], chave);
    if (found) return found;
  }
  return null;
}

export default function FileExplorerPage() {
  const { hasPermission } = useAuth();
  const canManageAny =
    hasPermission("FILES_MANAGE") || hasPermission("PEOPLE_DOCS_MANAGE");
  const canManageGeneral = hasPermission("FILES_MANAGE");
  const [params, setParams] = useSearchParams();

  const rawFolder = params.get("folder");
  const folderId =
    rawFolder && /^\d+$/.test(rawFolder) ? Number(rawFolder) : null;

  const scopeKey = params.get("raiz") ?? "";
  const scopeMeta = SCOPED_ROOTS[scopeKey] ?? null;

  const canViewGallery = hasPermission("GALLERY_VIEW");
  const requestedTab: "arquivos" | "galeria" =
    params.get("aba") === "galeria" && canViewGallery ? "galeria" : "arquivos";
  const tab: "arquivos" | "galeria" = scopeMeta ? "arquivos" : requestedTab;

  const treeQuery = useFileTree();
  const tree = useMemo(() => treeQuery.data ?? [], [treeQuery.data]);
  const scopeRoot = useMemo(
    () => (scopeMeta ? findFolderByKey(tree, scopeKey) : null),
    [scopeMeta, tree, scopeKey]
  );
  const scopeIds = useMemo(
    () => (scopeRoot ? new Set(descendantIds(scopeRoot)) : null),
    [scopeRoot]
  );
  const scopePending = Boolean(scopeMeta) && treeQuery.isLoading;
  const scopeMissing = Boolean(scopeMeta) && !treeQuery.isLoading && !scopeRoot;
  const effectiveFolderId = scopeRoot
    ? folderId && scopeIds?.has(folderId)
      ? folderId
      : scopeRoot.id
    : folderId;
  const itemsEnabled = !scopePending && !scopeMissing;

  const itemsQuery = useFolderItems(effectiveFolderId, itemsEnabled);
  const breadcrumbQuery = useFolderBreadcrumb(effectiveFolderId, itemsEnabled);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const searchQuery = useFileSearch(debouncedSearch);
  const searching = debouncedSearch.trim().length >= 2;

  const [view, setView] = useState<"grid" | "list">(() => {
    if (typeof window === "undefined") return "grid";
    return window.localStorage.getItem("d3tec-files-view") === "list"
      ? "list"
      : "grid";
  });
  const usageQuery = useStorageUsage();

  const [selected, setSelected] = useState<Selected>(null);
  const [nameTarget, setNameTarget] = useState<NameTarget>(null);
  const [moveTarget, setMoveTarget] = useState<MoveTargetState>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [previewFile, setPreviewFile] = useState<FileAsset | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createFolderMutation = useCreateFolder();
  const renameFolderMutation = useRenameFolder();
  const moveFolderMutation = useMoveFolder();
  const deleteFolderMutation = useDeleteFolder();
  const uploadMutation = useUploadFiles();
  const renameFileMutation = useRenameFile();
  const moveFileMutation = useMoveFile();
  const deleteFileMutation = useDeleteFile();

  const items = itemsQuery.data;
  const breadcrumb = useMemo(() => {
    const raw = breadcrumbQuery.data ?? [];
    if (!scopeRoot) return raw;
    const index = raw.findIndex((item) => item.id === scopeRoot.id);
    return index >= 0 ? raw.slice(index) : [scopeRoot];
  }, [breadcrumbQuery.data, scopeRoot]);
  const searchResults = useMemo(() => {
    const results = searchQuery.data ?? [];
    if (!scopeIds) return results;
    return results.filter(
      (result) => result.file.folderId != null && scopeIds.has(result.file.folderId)
    );
  }, [searchQuery.data, scopeIds]);
  const canManageContent = items?.podeGerenciarConteudo ?? false;
  const canDeleteContent = items?.podeExcluirConteudo ?? false;

  const selectedFolder =
    selected?.type === "folder"
      ? (items?.folders.find((folder) => folder.id === selected.id) ?? null)
      : null;
  const selectedFile =
    selected?.type === "file"
      ? (items?.files.find((file) => file.id === selected.id) ?? null)
      : null;

  const selectedType = selectedFolder
    ? "folder"
    : selectedFile
      ? "file"
      : null;

  const busy =
    createFolderMutation.isPending ||
    renameFolderMutation.isPending ||
    moveFolderMutation.isPending ||
    deleteFolderMutation.isPending ||
    renameFileMutation.isPending ||
    moveFileMutation.isPending ||
    deleteFileMutation.isPending;

  const uploading = uploadMutation.isPending;

  const scopedTree = useMemo(
    () => (scopeRoot ? [scopeRoot] : tree),
    [scopeRoot, tree]
  );

  const moveTargets = useMemo(() => {
    const all = flattenFolders(scopedTree);
    if (!moveTarget || moveTarget.excludedIds.length === 0) return all;
    return all.filter((target) => !moveTarget.excludedIds.includes(target.id));
  }, [scopedTree, moveTarget]);

  const usage = usageQuery.data;
  const usagePercent =
    usage && usage.limite > 0
      ? Math.min(100, Math.round((usage.usado / usage.limite) * 100))
      : 0;

  function changeView(next: "grid" | "list") {
    setView(next);
    window.localStorage.setItem("d3tec-files-view", next);
  }

  function handleFileDragStart(
    event: DragEvent<HTMLDivElement>,
    file: FileAsset
  ) {
    event.stopPropagation();
    event.dataTransfer.setData(FILE_DRAG_TYPE, String(file.id));
    event.dataTransfer.effectAllowed = "move";
  }

  async function handleMoveFileTo(fileId: number, destination: number | null) {
    const dragged = items?.files.find((file) => file.id === fileId);
    if (dragged && dragged.folderId === destination) return;

    try {
      await moveFileMutation.mutateAsync({ id: fileId, folderId: destination });
      toast.success("Arquivo movido.");
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível mover o arquivo."));
    }
  }

  function goToFolder(id: number | null) {
    let target = id;
    if (scopeRoot) {
      target = id ?? scopeRoot.id;
      if (!scopeIds?.has(target)) return;
    }

    const next = new URLSearchParams(params);
    if (target) next.set("folder", String(target));
    else next.delete("folder");
    setParams(next);
    setSelected(null);
  }

  function clearScope() {
    const next = new URLSearchParams(params);
    next.delete("raiz");
    next.delete("folder");
    setParams(next);
    setSelected(null);
  }

  function changeTab(nextTab: "arquivos" | "galeria") {
    const next = new URLSearchParams(params);
    if (nextTab === "galeria") next.set("aba", "galeria");
    else next.delete("aba");
    setParams(next, { replace: true });
    setSelected(null);
  }

  async function handleUpload(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    if (files.length > 20) {
      toast.error("Envie no máximo 20 arquivos por vez.");
      return;
    }

    setUploadProgress(0);
    try {
      await uploadMutation.mutateAsync({
        folderId: effectiveFolderId,
        files,
        onProgress: setUploadProgress,
      });
      toast.success(
        files.length === 1
          ? "Arquivo enviado."
          : `${files.length} arquivos enviados.`
      );
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível enviar os arquivos."));
    } finally {
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDownloadFile(file: FileAsset) {
    try {
      const { blob, filename } = await downloadFile(file.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível baixar o arquivo."));
    }
  }

  function openFile(file: FileAsset) {
    if (isPreviewable(file.mime)) {
      setPreviewFile(file);
    } else {
      void handleDownloadFile(file);
    }
  }

  async function confirmName(name: string) {
    if (!nameTarget) return;

    try {
      if (nameTarget.mode === "create") {
        await createFolderMutation.mutateAsync({
          nome: name,
          parentId: nameTarget.parentId,
        });
        toast.success("Pasta criada.");
      } else if (nameTarget.mode === "rename-folder") {
        await renameFolderMutation.mutateAsync({
          id: nameTarget.id,
          nome: name,
        });
        toast.success("Pasta renomeada.");
      } else {
        await renameFileMutation.mutateAsync({
          id: nameTarget.id,
          nome: name,
        });
        toast.success("Arquivo renomeado.");
      }
      setNameTarget(null);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível salvar."));
    }
  }

  async function confirmMove(destination: number | null) {
    if (!moveTarget) return;

    try {
      if (moveTarget.type === "folder") {
        await moveFolderMutation.mutateAsync({
          id: moveTarget.id,
          parentId: destination,
        });
      } else {
        await moveFileMutation.mutateAsync({
          id: moveTarget.id,
          folderId: destination,
        });
      }
      toast.success("Item movido.");
      setMoveTarget(null);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível mover o item."));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.type === "folder") {
        await deleteFolderMutation.mutateAsync(deleteTarget.id);
      } else {
        await deleteFileMutation.mutateAsync(deleteTarget.id);
      }
      toast.success(
        deleteTarget.type === "folder" ? "Pasta excluída." : "Arquivo excluído."
      );
      setSelected(null);
      setDeleteTarget(null);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível excluir o item."));
    }
  }

  async function handleTreeMove(id: number, parentId: number | null) {
    try {
      await moveFolderMutation.mutateAsync({ id, parentId });
      toast.success("Pasta movida.");
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível mover a pasta."));
    }
  }

  async function handleTreeRename(id: number, nome: string) {
    try {
      await renameFolderMutation.mutateAsync({ id, nome });
      toast.success("Pasta renomeada.");
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível renomear a pasta."));
    }
  }

  function handleSelect(item: { type: "folder" | "file"; id: number }) {
    setSelected(item);
  }

  function handleOpenSelected() {
    if (selectedFolder) {
      goToFolder(selectedFolder.id);
      return;
    }
    if (selectedFile) openFile(selectedFile);
  }

  function handleRenameSelected() {
    if (!canManageContent) return;
    if (selectedFolder) {
      if (selectedFolder.sistema) return;
      setNameTarget({
        mode: "rename-folder",
        id: selectedFolder.id,
        nome: selectedFolder.nome,
      });
      return;
    }
    if (selectedFile) {
      setNameTarget({
        mode: "rename-file",
        id: selectedFile.id,
        nome: selectedFile.nomeExibicao,
      });
    }
  }

  function handleMoveSelected() {
    if (!canManageContent) return;
    if (selectedFolder) {
      if (selectedFolder.sistema) return;
      const full = findFolder(tree, selectedFolder.id) ?? selectedFolder;
      setMoveTarget({
        type: "folder",
        id: selectedFolder.id,
        nome: selectedFolder.nome,
        currentFolderId: selectedFolder.parentId,
        excludedIds: descendantIds(full),
      });
      return;
    }
    if (selectedFile) {
      setMoveTarget({
        type: "file",
        id: selectedFile.id,
        nome: selectedFile.nomeExibicao,
        currentFolderId: selectedFile.folderId,
        excludedIds: [],
      });
    }
  }

  function handleDeleteSelected() {
    if (!canDeleteContent) return;
    if (selectedFolder) {
      if (selectedFolder.sistema) return;
      setDeleteTarget({
        type: "folder",
        id: selectedFolder.id,
        nome: selectedFolder.nome,
      });
      return;
    }
    if (selectedFile) {
      setDeleteTarget({
        type: "file",
        id: selectedFile.id,
        nome: selectedFile.nomeExibicao,
      });
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    const externalFile = event.dataTransfer.types.includes("Files");
    const internalFile = hasFileDrag(event.dataTransfer);
    if (!canManageContent || (!externalFile && !internalFile)) return;
    event.preventDefault();
    event.stopPropagation();
    if (externalFile) setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node)) return;
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setDragging(false);
    if (!canManageContent) return;
    if (event.dataTransfer.types.includes("Files")) {
      void handleUpload(event.dataTransfer.files);
    }
  }

  const nameDialogTitle =
    nameTarget?.mode === "create"
      ? "Nova pasta"
      : nameTarget?.mode === "rename-folder"
        ? "Renomear pasta"
        : "Renomear arquivo";

  const nameDialogLabel =
    nameTarget?.mode === "create"
      ? "Nome da pasta"
      : "Nome do item";

  const nameDialogInitial =
    nameTarget && nameTarget.mode !== "create" ? nameTarget.nome : "";

  const nameDialogBusy =
    createFolderMutation.isPending ||
    renameFolderMutation.isPending ||
    renameFileMutation.isPending;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            {tab === "galeria"
              ? "Galeria"
              : scopeMeta
                ? `Documentos · ${scopeMeta.label}`
                : "Arquivos"}
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            {tab === "galeria"
              ? "Fotos publicadas no site, agrupadas por álbum. Visualização somente leitura — para editar, use a tela da Galeria."
              : scopeMeta
                ? scopeMeta.description
                : "Documentos internos da EJ: atas, contratos, propostas e materiais. Organize em pastas e mantenha tudo em um só lugar."}
          </p>
        </div>

        {canViewGallery && !scopeMeta && (
          <div
            role="tablist"
            aria-label="Seções do painel de arquivos"
            className="inline-flex w-fit rounded-admin border border-brand-blue-100 bg-white p-1 shadow-card dark:border-admin-border dark:bg-admin-surface"
          >
            {(
              [
                { value: "arquivos", label: "Arquivos", Icon: FolderOpen },
                { value: "galeria", label: "Galeria", Icon: Images },
              ] as const
            ).map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => changeTab(value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-admin px-4 py-2 text-sm font-semibold transition-colors",
                  tab === value
                    ? "bg-brand-blue text-white dark:bg-brand-violet"
                    : "text-brand-950/70 hover:text-brand-950 dark:text-white/70 dark:hover:text-white"
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={(event) => void handleUpload(event.target.files ?? [])}
      />

      {tab === "arquivos" ? (
        scopeMissing ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
              <FolderOpen className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Pasta não encontrada ou sem acesso
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-brand-950/70 dark:text-white/70">
              Sua conta não tem acesso à pasta desta diretoria. Fale com um
              administrador se precisar de permissão.
            </p>
            <button
              type="button"
              onClick={clearScope}
              className="mt-5 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              Abrir Arquivos gerais
            </button>
          </div>
        ) : scopePending ? (
          <div
            aria-busy="true"
            className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface"
          >
            <Loader2 className="mx-auto size-6 animate-spin text-brand-blue dark:text-brand-200" />
            <p className="mt-3 text-sm text-brand-950/70 dark:text-white/70">
              Carregando a pasta da diretoria...
            </p>
          </div>
        ) : (
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="min-w-0 lg:sticky lg:top-4 lg:self-start">
            <FolderTree
              folders={scopeRoot ? scopeRoot.children ?? [] : tree}
              selectedFolderId={effectiveFolderId}
              canManage={canManageAny}
              canManageGeneral={canManageGeneral}
              rootLabel={scopeRoot?.nome}
              rootFolderId={scopeRoot?.id ?? null}
              canManageRoot={scopeRoot?.podeGerenciarConteudo ?? false}
              onSelect={goToFolder}
              onMove={(id, parentId) => void handleTreeMove(id, parentId)}
              onRename={(id, nome) => void handleTreeRename(id, nome)}
              onFileDrop={(fileId, destination) =>
                void handleMoveFileTo(fileId, destination)
              }
            />

            {usage && (
              <div
                className="mt-3 rounded-admin border border-brand-blue-100 bg-white p-3 shadow-card dark:border-admin-border dark:bg-admin-surface"
                title="Espaço total usado por todos os arquivos do módulo."
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-brand-950/60 dark:text-white/60">
                  <span className="font-medium">Armazenamento do módulo</span>
                  <span>
                    {formatFileSize(usage.usado)}
                    {usage.limite > 0
                      ? ` de ${formatFileSize(usage.limite)}`
                      : " · sem limite"}
                  </span>
                </div>
                {usage.limite > 0 && (
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-admin-surface-soft">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        usagePercent >= 90
                          ? "bg-red-500"
                          : usagePercent >= 75
                            ? "bg-amber-500"
                            : "bg-brand-blue dark:bg-brand-violet"
                      )}
                      style={{ width: `${Math.max(2, usagePercent)}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </aside>

          <main className="min-w-0 space-y-3">
            <FileToolbar
              search={search}
              onSearchChange={setSearch}
              canManage={canManageContent}
              canDelete={canDeleteContent}
              selectedType={searching ? null : selectedType}
              selectionLocked={!!selectedFolder?.sistema}
              view={view}
              onViewChange={changeView}
              busy={busy}
              uploading={uploading}
              uploadProgress={uploadProgress}
              onNewFolder={() =>
                setNameTarget({ mode: "create", parentId: effectiveFolderId })
              }
              onUpload={() => fileInputRef.current?.click()}
              onOpen={handleOpenSelected}
              onDownload={() => {
                if (selectedFile) void handleDownloadFile(selectedFile);
              }}
              onRename={handleRenameSelected}
              onMove={handleMoveSelected}
              onDelete={handleDeleteSelected}
            />

            {!searching && (
              <FileBreadcrumb
                items={breadcrumb}
                rootLabel={scopeRoot ? null : "Arquivos"}
                onNavigate={goToFolder}
              />
            )}

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                "relative min-h-[320px] rounded-admin transition-shadow",
                dragging && "ring-2 ring-brand-blue/50 dark:ring-brand-electric/50"
              )}
            >
              {dragging && (
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-admin border-2 border-dashed border-brand-blue bg-brand-blue/5 text-brand-blue backdrop-blur-[1px] dark:border-brand-electric dark:bg-brand-electric/10 dark:text-brand-200">
                  <UploadCloud className="size-8" />
                  <p className="text-sm font-semibold">Solte para enviar</p>
                </div>
              )}

              {searching ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-brand-950/65 dark:text-white/65">
                    <span>
                      Resultados para <strong>{debouncedSearch}</strong>
                    </span>
                    {searchQuery.isFetching && (
                      <Loader2 className="size-3.5 animate-spin" />
                    )}
                  </div>

                  {searchQuery.isLoading ? (
                    <div className="space-y-2" aria-busy="true">
                      {Array.from({ length: 4 }).map((_, index) => (
                        <div
                          key={index}
                          className="h-16 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
                        />
                      ))}
                    </div>
                  ) : searchQuery.isError ? (
                    <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center text-sm text-brand-950/70 dark:border-admin-border dark:bg-admin-surface dark:text-white/70">
                      Não foi possível buscar os arquivos.
                      <button
                        type="button"
                        onClick={() => void searchQuery.refetch()}
                        className="ml-2 font-semibold text-brand-blue underline-offset-2 hover:underline dark:text-brand-200"
                      >
                        Tentar novamente
                      </button>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 px-6 py-12 text-center dark:border-admin-border dark:bg-admin-surface/60">
                      <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                        Nenhum arquivo encontrado
                      </p>
                      <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">
                        Tente outro termo ou confira o nome completo.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.map((result) => (
                        <div
                          key={result.file.id}
                          className="flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-white p-3 shadow-card dark:border-admin-border dark:bg-admin-surface"
                        >
                          <FileTypeIcon
                            mime={result.file.mime}
                            name={result.file.nomeExibicao}
                            className="size-7 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-brand-950 dark:text-white">
                              {result.file.nomeExibicao}
                            </p>
                            <p className="truncate text-xs text-brand-950/55 dark:text-white/55">
                              {result.folderPath || "Arquivos"} ·{" "}
                              {formatFileSize(result.file.tamanho)}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => goToFolder(result.file.folderId)}
                            className="hidden rounded-admin text-brand-950/70 hover:bg-brand-blue-50 dark:text-white/70 dark:hover:bg-admin-surface-hover sm:inline-flex"
                          >
                            <FolderOpen className="size-3.5" />
                            Pasta
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Baixar ${result.file.nomeExibicao}`}
                            onClick={() => void handleDownloadFile(result.file)}
                            className="rounded-admin text-brand-950/70 hover:bg-brand-blue-50 dark:text-white/70 dark:hover:bg-admin-surface-hover"
                          >
                            <Download className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => openFile(result.file)}
                            className="rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                          >
                            Abrir
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : itemsQuery.isError ? (
                <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
                  <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                    Não foi possível carregar a pasta
                  </p>
                  <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">
                    Verifique a conexão e tente novamente.
                  </p>
                  <Button
                    type="button"
                    onClick={() => void itemsQuery.refetch()}
                    className="mt-4 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep"
                  >
                    Tentar novamente
                  </Button>
                </div>
              ) : view === "list" ? (
                <FileList
                  items={items}
                  loading={itemsQuery.isLoading}
                  canManage={canManageContent}
                  selected={selected}
                  onSelect={handleSelect}
                  onOpenFolder={goToFolder}
                  onOpenFile={openFile}
                  onDownloadFile={(file) => void handleDownloadFile(file)}
                  onFileDrop={(fileId, destination) =>
                    void handleMoveFileTo(fileId, destination)
                  }
                  onFileDragStart={handleFileDragStart}
                />
              ) : (
                <FileGrid
                  items={items}
                  loading={itemsQuery.isLoading}
                  canManage={canManageContent}
                  selected={selected}
                  onSelect={handleSelect}
                  onOpenFolder={goToFolder}
                  onOpenFile={openFile}
                  onDownloadFile={(file) => void handleDownloadFile(file)}
                  onFileDrop={(fileId, destination) =>
                    void handleMoveFileTo(fileId, destination)
                  }
                  onFileDragStart={handleFileDragStart}
                />
              )}
            </div>
          </main>
        </div>
        )
      ) : (
        <FilesGallerySection />
      )}

      {nameTarget && (
        <NameDialog
          isOpen
          title={nameDialogTitle}
          label={nameDialogLabel}
          initialValue={nameDialogInitial}
          confirmLabel={
            nameTarget.mode === "create" ? "Criar pasta" : "Salvar nome"
          }
          busy={nameDialogBusy}
          onClose={() => setNameTarget(null)}
          onConfirm={(name) => void confirmName(name)}
        />
      )}

      {moveTarget && (
        <MoveDialog
          isOpen
          title={moveTarget.type === "folder" ? "Mover pasta" : "Mover arquivo"}
          targets={moveTargets}
          currentFolderId={moveTarget.currentFolderId}
          rootLabel={scopeRoot ? null : "Arquivos (raiz)"}
          busy={moveFolderMutation.isPending || moveFileMutation.isPending}
          onClose={() => setMoveTarget(null)}
          onConfirm={(destination) => void confirmMove(destination)}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title={
          deleteTarget?.type === "folder" ? "Excluir pasta" : "Excluir arquivo"
        }
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome ?? ""}"?`}
      />

      <FilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={(file) => void handleDownloadFile(file)}
      />

    </div>
  );
}
