import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  createGalleryAlbum,
  updateGalleryAlbum,
  type GalleryAlbum,
} from "@/services/gallery.service";

type GalleryAlbumDialogProps = {
  album: GalleryAlbum | null;
  onClose: () => void;
  onSaved: (album: GalleryAlbum) => void;
};

export function GalleryAlbumDialog({
  album,
  onClose,
  onSaved,
}: GalleryAlbumDialogProps) {
  const [titulo, setTitulo] = useState(album?.titulo ?? "");
  const [descricao, setDescricao] = useState(album?.descricao ?? "");
  const [capaUrl, setCapaUrl] = useState(album?.capaUrl ?? "");
  const [ordem, setOrdem] = useState(String(album?.ordem ?? 0));
  const [ativo, setAtivo] = useState(album?.ativo ?? true);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!titulo.trim()) {
      toast.error("Informe o nome do álbum.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        capaUrl: capaUrl.trim(),
        ordem: Number(ordem) || 0,
        ativo,
      };

      const saved = album
        ? await updateGalleryAlbum(album.id, payload)
        : await createGalleryAlbum(payload);

      toast.success(album ? "Álbum atualizado!" : "Álbum criado!");
      onSaved(saved);
      onClose();
    } catch (error: unknown) {
      const maybe = error as { response?: { data?: { message?: string } } };
      toast.error(maybe?.response?.data?.message || "Erro ao salvar o álbum.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={album ? "Editar álbum" : "Novo álbum"}
      width="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="album-titulo"
            className="text-sm font-semibold text-brand-950 dark:text-white"
          >
            Nome do álbum *
          </label>
          <Input
            id="album-titulo"
            value={titulo}
            onChange={(event) => setTitulo(event.target.value)}
            placeholder="Ex.: Porto 2026"
            className="h-11 rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="album-descricao"
            className="text-sm font-semibold text-brand-950 dark:text-white"
          >
            Descrição
          </label>
          <Textarea
            id="album-descricao"
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            placeholder="Conte brevemente sobre o evento ou registro."
            rows={3}
            className="rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
          <div className="space-y-1.5">
            <label
              htmlFor="album-capa"
              className="text-sm font-semibold text-brand-950 dark:text-white"
            >
              URL da capa
            </label>
            <Input
              id="album-capa"
              value={capaUrl}
              onChange={(event) => setCapaUrl(event.target.value)}
              placeholder="Deixe vazio para usar a primeira foto"
              className="h-11 rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="album-ordem"
              className="text-sm font-semibold text-brand-950 dark:text-white"
            >
              Ordem
            </label>
            <Input
              id="album-ordem"
              type="number"
              min={0}
              value={ordem}
              onChange={(event) => setOrdem(event.target.value)}
              className="h-11 rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAtivo((value) => !value)}
          className="flex w-full items-center justify-between gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 py-3 text-left dark:border-admin-border dark:bg-admin-surface-hover"
        >
          <span>
            <span className="block text-sm font-semibold text-brand-950 dark:text-white">
              Álbum ativo
            </span>
            <span className="block text-xs text-brand-950/70 dark:text-white/70">
              Álbuns inativos não aparecem no site.
            </span>
          </span>
          <span
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
              ativo ? "bg-brand-blue dark:bg-brand-violet" : "bg-brand-200 dark:bg-white/20"
            )}
          >
            <span
              className={cn(
                "size-5 rounded-full bg-white shadow transition-transform",
                ativo ? "translate-x-5.5" : "translate-x-0.5"
              )}
            />
          </span>
        </button>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin px-5 py-2.5 text-sm font-semibold text-brand-950/80 transition-colors hover:bg-brand-blue-50 dark:text-white/80 dark:hover:bg-white/5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-admin bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {submitting ? "Salvando..." : album ? "Salvar alterações" : "Criar álbum"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
