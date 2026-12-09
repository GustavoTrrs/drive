import { useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  ExternalLink,
  Eye,
  FolderOpen,
  Loader2,
  Paperclip,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { formatFileDate, formatFileSize, isPreviewable } from "@/lib/fileFormat";
import {
  deleteContractDocument,
  downloadFile,
  getContractDocuments,
  uploadContractDocuments,
  type ContractDocuments,
  type FileAsset,
} from "@/services/files.service";
import { FileTypeIcon } from "@/pages/files/components/FileCard";
import { FilePreviewModal } from "@/pages/files/components/FilePreviewModal";

const MAX_FILES = 20;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

type Props = {
  contractId: number;
};

export function ContractDocumentsSection({ contractId }: Props) {
  const [documents, setDocuments] = useState<ContractDocuments | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<FileAsset | null>(null);
  const [deleting, setDeleting] = useState<FileAsset | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    getContractDocuments(contractId)
      .then((data) => {
        if (!active) return;
        setDocuments(data);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [contractId, reload]);

  const files = documents?.files ?? [];
  const canManage = documents?.podeGerenciarConteudo ?? false;
  const canDelete = documents?.podeExcluirConteudo ?? false;

  async function sendFiles(input: FileList | File[]) {
    const selected = Array.from(input);
    if (selected.length === 0) return;

    if (selected.length > MAX_FILES) {
      toast.error(`Envie no máximo ${MAX_FILES} arquivos por vez.`);
      return;
    }

    const tooLarge = selected.find((file) => file.size > MAX_FILE_SIZE);
    if (tooLarge) {
      toast.error(`"${tooLarge.name}" passa do limite de 10 MB.`);
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      await uploadContractDocuments(contractId, selected, setProgress);
      toast.success(
        selected.length === 1
          ? "Documento enviado."
          : `${selected.length} documentos enviados.`
      );
      setReload((token) => token + 1);
    } catch (uploadError: unknown) {
      toast.error(
        toAppErrorDetails(
          uploadError,
          "Não foi possível enviar os documentos."
        ).message
      );
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!canManage || uploading) return;
    void sendFiles(event.dataTransfer.files);
  }

  async function handleDownload(file: FileAsset) {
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
    } catch {
      toast.error("Não foi possível baixar o documento.");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteContractDocument(contractId, deleting.id);
      toast.success("Documento excluído.");
      setDeleting(null);
      setReload((token) => token + 1);
    } catch (deleteError: unknown) {
      toast.error(
        toAppErrorDetails(
          deleteError,
          "Não foi possível excluir o documento."
        ).message
      );
    }
  }

  return (
    <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            <FolderOpen className="size-4 text-brand-blue dark:text-brand-300" />
            Documentos do contrato
          </h2>
          <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
            {files.length === 0
              ? "Nenhum documento anexado."
              : `${files.length} documento(s) anexado(s)`}
            {" · "}PDF, imagens, Word, Excel, texto ou ZIP · até 10 MB cada
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {documents?.folderId && (
            <Link
              to={`/admin/arquivos?folder=${documents.folderId}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-admin border border-brand-blue-100 px-3 text-xs font-semibold text-brand-950/80 transition-colors hover:border-brand-blue-200 hover:text-brand-950 dark:border-admin-border dark:text-white/80 dark:hover:text-white"
            >
              <ExternalLink className="size-3.5" />
              Abrir no Financeiro
            </Link>
          )}
          {canManage && (
            <Button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <UploadCloud className="size-4" />
              )}
              Enviar documentos
            </Button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(event) => {
          if (event.target.files) void sendFiles(event.target.files);
        }}
      />

      {loading ? (
        <div className="mt-4 space-y-2" aria-busy="true">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-14 animate-pulse rounded-admin bg-brand-blue-50/60 dark:bg-admin-surface-hover"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-4 rounded-admin border border-brand-blue-100 p-4 text-sm text-brand-950 dark:border-admin-border dark:text-white">
          Não foi possível carregar os documentos.
          <button
            type="button"
            onClick={() => setReload((token) => token + 1)}
            className="ml-2 font-semibold text-brand-blue hover:underline dark:text-brand-200"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          {canManage && (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                if (!uploading) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "mt-4 rounded-admin border border-dashed p-6 text-center transition-colors",
                dragging
                  ? "border-brand-blue bg-brand-blue-50/70 dark:border-brand-electric dark:bg-brand-electric/10"
                  : "border-brand-blue-200 bg-brand-blue-50/30 dark:border-admin-border dark:bg-admin-surface-hover/40"
              )}
            >
              <UploadCloud className="mx-auto size-6 text-brand-blue dark:text-brand-300" />
              <p className="mt-2 text-sm text-brand-950/70 dark:text-white/70">
                Arraste os arquivos aqui ou{" "}
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={uploading}
                  className="font-semibold text-brand-blue hover:underline disabled:opacity-60 dark:text-brand-200"
                >
                  escolha do computador
                </button>
              </p>
              <p className="mt-1 text-[11px] text-brand-950/45 dark:text-white/45">
                Até {MAX_FILES} arquivos por envio
              </p>
            </div>
          )}

          {uploading && (
            <div className="mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-admin-surface-hover">
                <div
                  className="h-full rounded-full bg-brand-blue transition-all dark:bg-brand-electric"
                  style={{ width: `${Math.max(progress, 5)}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-brand-950/60 dark:text-white/60">
                Enviando… {progress}%
              </p>
            </div>
          )}

          {files.length > 0 ? (
            <ul className="mt-4 divide-y divide-brand-blue-50 dark:divide-admin-border/60">
              {files.map((file) => (
                <li key={file.id} className="flex items-center gap-3 py-2.5">
                  <FileTypeIcon
                    mime={file.mime}
                    name={file.nomeExibicao}
                    className="size-7 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-brand-950 dark:text-white">
                      {file.nomeExibicao}
                    </p>
                    <p className="text-[11px] text-brand-950/50 dark:text-white/50">
                      {formatFileSize(file.tamanho)} ·{" "}
                      {formatFileDate(file.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {isPreviewable(file.mime) && (
                      <button
                        type="button"
                        onClick={() => setPreview(file)}
                        aria-label={`Visualizar ${file.nomeExibicao}`}
                        title="Visualizar"
                        className="rounded-admin p-1.5 text-brand-950/60 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/60 dark:hover:bg-admin-surface-hover dark:hover:text-white"
                      >
                        <Eye className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDownload(file)}
                      aria-label={`Baixar ${file.nomeExibicao}`}
                      title="Baixar"
                      className="rounded-admin p-1.5 text-brand-950/60 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/60 dark:hover:bg-admin-surface-hover dark:hover:text-white"
                    >
                      <Download className="size-4" />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleting(file)}
                        aria-label={`Excluir ${file.nomeExibicao}`}
                        title="Excluir"
                        className="rounded-admin p-1.5 text-brand-950/60 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-white/60 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            !canManage && (
              <p className="mt-4 flex items-center justify-center gap-2 rounded-admin border border-dashed border-brand-blue-200 px-4 py-6 text-center text-sm text-brand-950/60 dark:border-admin-border dark:text-white/60">
                <Paperclip className="size-4" />
                Nenhum documento anexado a este contrato.
              </p>
            )
          )}

          {(documents?.foldersCount ?? 0) > 0 && (
            <p className="mt-3 text-[11px] text-brand-950/50 dark:text-white/50">
              Esta pasta também tem {(documents?.foldersCount ?? 0) === 1
                ? "1 subpasta"
                : `${documents?.foldersCount} subpastas`}
              .{" "}
              <Link
                to={`/admin/arquivos?folder=${documents?.folderId}`}
                className="font-semibold text-brand-blue hover:underline dark:text-brand-200"
              >
                Abrir no explorador
              </Link>
              .
            </p>
          )}
        </>
      )}

      <FilePreviewModal
        file={preview}
        onClose={() => setPreview(null)}
        onDownload={(file) => void handleDownload(file)}
      />

      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Excluir documento"
        message={`Excluir "${deleting?.nomeExibicao ?? ""}"? Essa ação não pode ser desfeita.`}
      />
    </section>
  );
}
