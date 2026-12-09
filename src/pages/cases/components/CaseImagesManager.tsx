import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { fileUrl } from "@/services/api";
import {
  deleteCaseImage,
  getAdminCaseImages,
  reorderCaseImages,
  setCaseCover,
  uploadCaseImages,
  type CaseImage,
} from "@/services/cases.service";
import { cn } from "@/lib/utils";

type CaseImagesManagerProps = {
  caseId: number;
  currentCover?: string;
  onCoverChanged?: (url: string) => void;
};

export function CaseImagesManager({
  caseId,
  currentCover,
  onCoverChanged,
}: CaseImagesManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<CaseImage[] | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CaseImage | null>(null);

  useEffect(() => {
    let active = true;

    getAdminCaseImages(caseId)
      .then((data) => {
        if (active) setImages(data);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar as imagens.");
      });

    return () => {
      active = false;
    };
  }, [caseId]);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    try {
      const uploaded = await uploadCaseImages(caseId, Array.from(fileList));
      setImages((current) => [...(current ?? []), ...uploaded]);

      if (!currentCover && uploaded[0]) {
        onCoverChanged?.(uploaded[0].imagemUrl);
      }
      toast.success(
        uploaded.length === 1
          ? "Imagem adicionada."
          : `${uploaded.length} imagens adicionadas.`
      );
    } catch {
      toast.error("Não foi possível enviar as imagens.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function move(index: number, direction: -1 | 1) {
    if (!images || busy) return;
    const target = index + direction;
    if (target < 0 || target >= images.length) return;

    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
    setBusy(true);

    try {
      const updated = await reorderCaseImages(
        caseId,
        next.map((image) => image.id)
      );
      setImages(updated);
    } catch {
      toast.error("Não foi possível reordenar as imagens.");
    } finally {
      setBusy(false);
    }
  }

  async function setCover(image: CaseImage) {
    if (busy) return;
    setBusy(true);
    try {
      const updated = await setCaseCover(caseId, image.id);
      setImages(updated);
      onCoverChanged?.(image.imagemUrl);
      toast.success("Capa do case atualizada.");
    } catch {
      toast.error("Não foi possível definir a capa.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteCaseImage(caseId, deleteTarget.id);
      setImages((current) =>
        (current ?? []).filter((image) => image.id !== deleteTarget.id)
      );
      if (deleteTarget.capa) {
        onCoverChanged?.("");
      }
      toast.success("Imagem excluída.");
    } catch {
      toast.error("Não foi possível excluir a imagem.");
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  }

  return (
    <section className="mt-8 rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            <ImagePlus className="size-4 text-brand-blue dark:text-brand-300" />
            Imagens do projeto
          </h2>
          <p className="mt-1 text-xs leading-5 text-brand-950/70 dark:text-white/70">
            Adicione quantas imagens quiser. A primeira vira capa se o case
            ainda não tiver uma.
          </p>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || busy}
          className="inline-flex h-10 items-center gap-2 rounded-admin bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          {uploading ? "Enviando..." : "Adicionar imagens"}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => void handleFiles(event.target.files)}
        />
      </div>

      {error ? (
        <p className="mt-6 text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : images === null ? (
        <p className="mt-6 flex items-center gap-2 text-sm text-brand-950/70 dark:text-white/70">
          <Loader2 className="size-4 animate-spin" />
          Carregando imagens...
        </p>
      ) : images.length === 0 ? (
        <p className="mt-6 rounded-admin border border-dashed border-brand-blue-100 px-4 py-8 text-center text-sm text-brand-950/60 dark:border-admin-border dark:text-white/60">
          Nenhuma imagem adicionada.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <figure
              key={image.id}
              className={cn(
                "overflow-hidden rounded-admin border bg-brand-blue-50/40 dark:bg-admin-surface-soft",
                image.capa
                  ? "border-brand-blue ring-2 ring-brand-blue/30 dark:border-brand-magenta dark:ring-brand-magenta/30"
                  : "border-brand-blue-100 dark:border-admin-border"
              )}
            >
              <img
                src={fileUrl(image.thumbnailUrl || image.imagemUrl)}
                alt={image.altText || "Imagem do case"}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />

              <figcaption className="flex items-center justify-between gap-2 px-2 py-2">
                <span className="min-w-0 truncate text-[11px] font-medium text-brand-950/70 dark:text-white/70">
                  {image.capa ? "Capa do case" : `Imagem ${index + 1}`}
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0 || busy}
                    title="Mover para cima"
                    aria-label="Mover imagem para cima"
                    className="flex size-7 items-center justify-center rounded-admin text-brand-950/70 transition-colors hover:bg-brand-blue-50 disabled:opacity-30 dark:text-white/70 dark:hover:bg-admin-surface-hover"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === images.length - 1 || busy}
                    title="Mover para baixo"
                    aria-label="Mover imagem para baixo"
                    className="flex size-7 items-center justify-center rounded-admin text-brand-950/70 transition-colors hover:bg-brand-blue-50 disabled:opacity-30 dark:text-white/70 dark:hover:bg-admin-surface-hover"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCover(image)}
                    disabled={busy || image.capa}
                    title="Definir como capa"
                    aria-label="Definir como capa"
                    className="flex size-7 items-center justify-center rounded-admin text-brand-blue transition-colors hover:bg-brand-blue-50 disabled:opacity-30 dark:text-brand-300 dark:hover:bg-admin-surface-hover"
                  >
                    <Star className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(image)}
                    disabled={busy}
                    title="Excluir imagem"
                    aria-label="Excluir imagem"
                    className="flex size-7 items-center justify-center rounded-admin text-red-600 transition-colors hover:bg-red-50 disabled:opacity-30 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Excluir imagem"
        message="Tem certeza que deseja excluir esta imagem do case?"
      />
    </section>
  );
}
