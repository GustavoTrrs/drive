import { useEffect, useMemo, useRef, useState } from "react";
import type { DragEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  Copy,
  Download,
  Eye,
  FolderInput,
  FolderOpen,
  FolderPlus,
  HardDrive,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useCopyDriveItem,
  useCreateDriveFolder,
  useDeleteDriveItem,
  useDriveConnection,
  useDriveFolder,
  useDriveSearch,
  useDriveStorage,
  useMoveDriveItem,
  useRenameDriveItem,
  useUploadDriveFiles,
} from "@/hooks/useGoogleDrive";
import { toAppErrorDetails } from "@/lib/appError";
import { cn } from "@/lib/utils";
import {
  downloadDriveFile,
  saveBlob,
  type DriveBreadcrumbItem,
  type DriveItem,
} from "@/services/googleDrive.service";
import { NameDialog } from "@/pages/files/components/NameDialog";
import { DriveConnectionPanel } from "./components/DriveConnectionPanel";
import { DriveFolderPickerDialog } from "./components/DriveFolderPickerDialog";
import { DriveItemList } from "./components/DriveItemList";
import { DrivePreviewModal } from "./components/DrivePreviewModal";
import { DriveStorageBar } from "./components/DriveStorageBar";

type NameTarget = { mode: "create" } | { mode: "rename"; item: DriveItem } | null;
type PickerTarget = { mode: "move" | "copy"; item: DriveItem } | null;

/** Motivos devolvidos pelo backend ao fim do OAuth (?conexao=erro&motivo=...). */
const CONNECTION_ERRORS: Record<string, string> = {
  estado_invalido: "O pedido de conexão expirou ou é inválido. Tente conectar novamente.",
  acesso_negado: "A conexão foi cancelada na tela do Google.",
  google_recusou: "O Google recusou a autorização. Tente novamente.",
  codigo_ausente: "O Google não retornou uma autorização válida. Tente novamente.",
  codigo_invalido: "A autorização do Google expirou. Tente conectar novamente.",
  sem_permissao: "Sua conta não tem permissão para gerenciar a conexão com o Google Drive.",
  sem_refresh_token: "O Google não concedeu acesso permanente. Tente conectar novamente.",
  escopo_negado: "Marque a permissão de acesso ao Google Drive na tela do Google e tente de novo.",
  falha_google: "Não foi possível concluir a conexão com o Google. Tente novamente.",
};

function errorMessage(error: unknown, fallback: string) {
  return toAppErrorDetails(error, fallback).message;
}

export default function GoogleDrivePage() {
  const { hasPermission } = useAuth();
  const canView = hasPermission("DRIVE_VIEW");
  const canTransfer = hasPermission("DRIVE_TRANSFER");
  const canEdit = hasPermission("DRIVE_EDIT");
  const canDelete = hasPermission("DRIVE_DELETE");
  const canManage = hasPermission("DRIVE_CONNECTION_MANAGE");

  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const folderId = searchParams.get("pasta");

  const connectionQuery = useDriveConnection();
  const connection = connectionQuery.data;
  const connected = !!connection?.connected;
  const explorerEnabled = connected && canView;

  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebouncedValue(searchText, 350);
  const searching = debouncedSearch.trim().length >= 2;

  const folderQuery = useDriveFolder(folderId, explorerEnabled && !searching);
  const searchQuery = useDriveSearch(debouncedSearch, explorerEnabled);
  const storageQuery = useDriveStorage(explorerEnabled);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nameTarget, setNameTarget] = useState<NameTarget>(null);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const [deleteTarget, setDeleteTarget] = useState<DriveItem | null>(null);
  const [previewItem, setPreviewItem] = useState<DriveItem | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createFolderMutation = useCreateDriveFolder();
  const renameMutation = useRenameDriveItem();
  const moveMutation = useMoveDriveItem();
  const copyMutation = useCopyDriveItem();
  const deleteMutation = useDeleteDriveItem();
  const uploadMutation = useUploadDriveFiles();

  // Resultado do OAuth: o backend redireciona para cá com ?conexao=...
  useEffect(() => {
    const result = searchParams.get("conexao");
    if (!result) return;
    if (result === "sucesso") {
      toast.success("Google Drive conectado. O sistema permanecerá conectado.");
    } else {
      const reason = searchParams.get("motivo") ?? "";
      toast.error(CONNECTION_ERRORS[reason] ?? "Não foi possível conectar o Google Drive.");
    }
    const next = new URLSearchParams(searchParams);
    next.delete("conexao");
    next.delete("motivo");
    setSearchParams(next, { replace: true });
    void queryClient.invalidateQueries({ queryKey: ["google-drive"] });
  }, [searchParams, setSearchParams, queryClient]);

  // Se o Drive deixar de estar conectado no meio do uso, atualiza a situação.
  const folderErrorStatus = toAppErrorDetails(folderQuery.error, "").status;
  useEffect(() => {
    if (folderErrorStatus === 503) {
      void queryClient.invalidateQueries({ queryKey: ["google-drive", "connection"] });
    }
  }, [folderErrorStatus, queryClient]);

  const items = useMemo<DriveItem[]>(() => {
    if (searching) return searchQuery.data ?? [];
    return [...(folderQuery.data?.folders ?? []), ...(folderQuery.data?.files ?? [])];
  }, [searching, searchQuery.data, folderQuery.data]);

  // Seleção derivada da lista atual: some ao trocar de pasta, buscar ou excluir.
  const selected = items.find((item) => item.id === selectedId) ?? null;

  const breadcrumb: DriveBreadcrumbItem[] = folderQuery.data?.breadcrumb ?? [];
  // A pasta atual vem da URL (vale também enquanto o conteúdo carrega).
  const currentFolderId = folderId;

  function goToFolder(id: string | null) {
    const next = new URLSearchParams(searchParams);
    if (id) next.set("pasta", id);
    else next.delete("pasta");
    setSearchParams(next);
    setSearchText("");
  }

  function openItem(item: DriveItem) {
    if (item.folder) {
      goToFolder(item.id);
      return;
    }
    if (item.previewable) {
      setPreviewItem(item);
    } else if (canTransfer) {
      void handleDownload(item);
    } else {
      setPreviewItem(item);
    }
  }

  async function handleDownload(item: DriveItem) {
    const toastId = toast.loading(`Baixando "${item.name}"...`);
    try {
      const { blob, filename } = await downloadDriveFile(item.id, item.name);
      saveBlob(blob, filename);
      toast.dismiss(toastId);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível baixar o arquivo."), { id: toastId });
    }
  }

  async function handleUpload(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0 || !canTransfer) return;
    setUploadProgress(0);
    try {
      await uploadMutation.mutateAsync({
        folderId: currentFolderId,
        files,
        onProgress: setUploadProgress,
      });
      toast.success(files.length === 1 ? "Arquivo enviado." : `${files.length} arquivos enviados.`);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível enviar os arquivos."));
    } finally {
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function confirmName(name: string) {
    if (!nameTarget) return;
    try {
      if (nameTarget.mode === "create") {
        await createFolderMutation.mutateAsync({ name, parentId: currentFolderId });
        toast.success("Pasta criada.");
      } else {
        await renameMutation.mutateAsync({ id: nameTarget.item.id, name });
        toast.success("Nome atualizado.");
      }
      setNameTarget(null);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível salvar."));
    }
  }

  async function confirmPicker(destination: string | null) {
    if (!pickerTarget) return;
    const { mode, item } = pickerTarget;
    try {
      if (mode === "move") {
        await moveMutation.mutateAsync({ id: item.id, parentId: destination });
        toast.success("Item movido.");
        setSelectedId(null);
      } else {
        await copyMutation.mutateAsync({ id: item.id, parentId: destination });
        toast.success(item.folder ? "Pasta copiada." : "Arquivo copiado.");
      }
      setPickerTarget(null);
    } catch (error: unknown) {
      toast.error(errorMessage(error, mode === "move" ? "Não foi possível mover." : "Não foi possível copiar."));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(deleteTarget.folder ? "Pasta enviada para a lixeira." : "Arquivo enviado para a lixeira.");
      setSelectedId(null);
      setDeleteTarget(null);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível excluir."));
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!canTransfer || searching || !event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node)) return;
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    if (!canTransfer || searching) return;
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files.length > 0) void handleUpload(event.dataTransfer.files);
  }

  const listLoading = searching ? searchQuery.isLoading : folderQuery.isLoading;
  const listError = searching ? searchQuery.error : folderQuery.error;
  const uploading = uploadProgress !== null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          Google Drive
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
          Arquivos e pastas guardados no Google Drive da EJ. Envie, organize e baixe materiais sem sair do
          painel.
        </p>
      </div>

      {connectionQuery.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-brand-950/60 dark:text-white/60">
          <Loader2 className="size-4 animate-spin" />
          Verificando a conexão com o Google Drive...
        </div>
      ) : connectionQuery.isError || !connection ? (
        <p className="rounded-admin border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {errorMessage(connectionQuery.error, "Não foi possível carregar a situação do Google Drive.")}
        </p>
      ) : (
        <div className="space-y-4">
          <DriveConnectionPanel connection={connection} canManage={canManage} />

          {connected && !canView && (
            <p className="text-sm text-brand-950/70 dark:text-white/70">
              Sua conta pode gerenciar a conexão, mas não tem permissão para ver os arquivos.
            </p>
          )}

          {explorerEnabled && (
            <div
              className="relative space-y-3"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                onChange={(event) => void handleUpload(event.target.files ?? [])}
              />

              {/* Caminho + busca + ações principais */}
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <nav
                  aria-label="Caminho de pastas"
                  className="flex min-w-0 items-center gap-1 overflow-x-auto rounded-admin border border-brand-blue-100 bg-white px-3 py-2 text-sm shadow-card dark:border-admin-border dark:bg-admin-surface"
                >
                  <button
                    type="button"
                    onClick={() => goToFolder(null)}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded px-1.5 py-1 font-medium transition-colors",
                      breadcrumb.length === 0 && !searching
                        ? "text-brand-blue dark:text-brand-200"
                        : "text-brand-950/70 hover:bg-brand-blue-50 dark:text-white/70 dark:hover:bg-admin-surface-hover"
                    )}
                  >
                    <HardDrive className="size-4" />
                    Google Drive
                  </button>
                  {searching ? (
                    <span className="flex shrink-0 items-center gap-1 text-brand-950/70 dark:text-white/70">
                      <ChevronRight className="size-3.5 opacity-50" />
                      Resultados da busca
                    </span>
                  ) : (
                    breadcrumb.map((crumb, index) => (
                      <span key={crumb.id} className="flex shrink-0 items-center gap-1">
                        <ChevronRight className="size-3.5 text-brand-950/35 dark:text-white/35" />
                        <button
                          type="button"
                          onClick={() => goToFolder(crumb.id)}
                          className={cn(
                            "max-w-[180px] truncate rounded px-1.5 py-1 transition-colors",
                            index === breadcrumb.length - 1
                              ? "font-semibold text-brand-950 dark:text-white"
                              : "text-brand-950/70 hover:bg-brand-blue-50 dark:text-white/70 dark:hover:bg-admin-surface-hover"
                          )}
                        >
                          {crumb.name}
                        </button>
                      </span>
                    ))
                  )}
                </nav>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/40 dark:text-white/40" />
                    <input
                      type="search"
                      value={searchText}
                      onChange={(event) => setSearchText(event.target.value)}
                      placeholder="Buscar no Drive..."
                      aria-label="Buscar arquivos e pastas"
                      className="h-9 w-56 rounded-admin border border-brand-blue-100 bg-white pl-9 pr-8 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white"
                    />
                    {searchText && (
                      <button
                        type="button"
                        aria-label="Limpar busca"
                        onClick={() => setSearchText("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-950/40 hover:text-brand-950 dark:text-white/40 dark:hover:text-white"
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </div>
                  {canEdit && !searching && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setNameTarget({ mode: "create" })}
                      className="h-9 gap-1.5 rounded-admin"
                    >
                      <FolderPlus className="size-4" />
                      Nova pasta
                    </Button>
                  )}
                  {canTransfer && !searching && (
                    <Button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="h-9 gap-1.5 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                    >
                      {uploading ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
                      {uploading ? `Enviando ${uploadProgress}%` : "Enviar arquivos"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Ações do item selecionado. O espaço fica sempre reservado: se a
                  barra surgisse só após o clique, empurraria a lista e o segundo
                  clique de um duplo clique cairia em outra linha. */}
              <div
                aria-live="polite"
                className={cn(
                  "flex min-h-[46px] flex-wrap items-center gap-1.5 rounded-admin border px-3 py-1.5 text-sm",
                  selected
                    ? "border-brand-blue-100 bg-brand-blue-50/50 dark:border-admin-border dark:bg-admin-surface-soft"
                    : "border-dashed border-brand-blue-100/70 text-brand-950/45 dark:border-admin-border/70 dark:text-white/45"
                )}
              >
              {!selected ? (
                <span className="text-xs">Selecione um item para ver as ações. Duplo clique abre a pasta ou o arquivo.</span>
              ) : (
                <>
                  <span className="mr-2 max-w-[260px] truncate font-medium text-brand-950 dark:text-white">
                    {selected.name}
                  </span>
                  <ActionButton
                    icon={selected.folder ? FolderOpen : Eye}
                    label={selected.folder ? "Abrir" : "Visualizar"}
                    onClick={() => (selected.folder ? goToFolder(selected.id) : setPreviewItem(selected))}
                  />
                  {!selected.folder && canTransfer && (
                    <ActionButton icon={Download} label="Baixar" onClick={() => void handleDownload(selected)} />
                  )}
                  {canEdit && (
                    <>
                      <ActionButton
                        icon={Pencil}
                        label="Renomear"
                        onClick={() => setNameTarget({ mode: "rename", item: selected })}
                      />
                      <ActionButton
                        icon={FolderInput}
                        label="Mover"
                        onClick={() => setPickerTarget({ mode: "move", item: selected })}
                      />
                      <ActionButton
                        icon={Copy}
                        label="Copiar"
                        onClick={() => setPickerTarget({ mode: "copy", item: selected })}
                      />
                    </>
                  )}
                  {canDelete && (
                    <ActionButton
                      icon={Trash2}
                      label="Excluir"
                      danger
                      onClick={() => setDeleteTarget(selected)}
                    />
                  )}
                  <button
                    type="button"
                    aria-label="Limpar seleção"
                    onClick={() => setSelectedId(null)}
                    className="ml-auto rounded p-1 text-brand-950/50 hover:text-brand-950 dark:text-white/50 dark:hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </>
              )}
              </div>

              {listError && toAppErrorDetails(listError, "").status === 404 && !searching ? (
                <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
                  <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                    Pasta não encontrada
                  </p>
                  <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
                    Ela pode ter sido excluída ou movida.
                  </p>
                  <Button
                    type="button"
                    onClick={() => goToFolder(null)}
                    className="mt-4 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet"
                  >
                    Voltar para o início
                  </Button>
                </div>
              ) : listError ? (
                <p className="rounded-admin border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                  {errorMessage(listError, "Não foi possível carregar os arquivos do Google Drive.")}
                </p>
              ) : (
                <DriveItemList
                  items={items}
                  loading={listLoading}
                  selectedId={selected?.id ?? null}
                  canDownload={canTransfer}
                  showPath={searching}
                  searching={searching}
                  emptyTitle={searching ? "Nada encontrado" : "Pasta vazia"}
                  emptyDescription={
                    searching
                      ? "Tente outro termo de busca."
                      : canTransfer
                        ? "Envie arquivos (ou arraste-os para cá) ou crie uma subpasta."
                        : "Ainda não há arquivos nesta pasta."
                  }
                  onSelect={(item) => setSelectedId(item.id)}
                  onOpen={openItem}
                  onDownload={(item) => void handleDownload(item)}
                />
              )}

              {dragging && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-admin border-2 border-dashed border-brand-blue bg-brand-blue-50/80 text-brand-blue dark:border-brand-electric dark:bg-admin-surface/90 dark:text-brand-200">
                  <span className="flex items-center gap-2 font-semibold">
                    <UploadCloud className="size-5" />
                    Solte para enviar para esta pasta
                  </span>
                </div>
              )}

              {storageQuery.data && <DriveStorageBar storage={storageQuery.data} />}
            </div>
          )}
        </div>
      )}

      {nameTarget && (
        <NameDialog
          isOpen
          title={nameTarget.mode === "create" ? "Nova pasta" : "Renomear"}
          label={nameTarget.mode === "create" ? "Nome da pasta" : "Novo nome"}
          initialValue={nameTarget.mode === "rename" ? nameTarget.item.name : ""}
          confirmLabel={nameTarget.mode === "create" ? "Criar" : "Salvar"}
          busy={createFolderMutation.isPending || renameMutation.isPending}
          onClose={() => setNameTarget(null)}
          onConfirm={(name) => void confirmName(name)}
        />
      )}

      {pickerTarget && (
        <DriveFolderPickerDialog
          isOpen
          title={
            pickerTarget.mode === "move"
              ? `Mover "${pickerTarget.item.name}"`
              : `Copiar "${pickerTarget.item.name}"`
          }
          confirmLabel={pickerTarget.mode === "move" ? "Mover" : "Copiar aqui"}
          busyLabel={pickerTarget.mode === "move" ? "Movendo..." : "Copiando..."}
          currentFolderId={pickerTarget.item.parentId}
          excludedId={pickerTarget.item.folder ? pickerTarget.item.id : null}
          busy={moveMutation.isPending || copyMutation.isPending}
          onClose={() => setPickerTarget(null)}
          onConfirm={(destination) => void confirmPicker(destination)}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title={deleteTarget?.folder ? "Excluir pasta" : "Excluir arquivo"}
        message={
          deleteTarget
            ? `"${deleteTarget.name}"${deleteTarget.folder ? " e todo o seu conteúdo" : ""} irá para a lixeira do Google Drive, onde fica disponível por 30 dias.`
            : ""
        }
      />

      <DrivePreviewModal
        item={previewItem}
        canDownload={canTransfer}
        onClose={() => setPreviewItem(null)}
        onDownload={(item) => void handleDownload(item)}
      />
    </div>
  );
}

function ActionButton({
  icon: Icon,
  label,
  danger = false,
  onClick,
}: {
  icon: typeof Eye;
  label: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-admin px-2.5 py-1.5 text-xs font-medium transition-colors",
        danger
          ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          : "text-brand-950/80 hover:bg-white hover:text-brand-blue dark:text-white/80 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}
