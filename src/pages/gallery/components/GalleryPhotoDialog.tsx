import { useState } from "react";
import type { FormEvent } from "react";
import { Check, Star } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  GALLERY_PAGE_OPTIONS,
  galleryImageUrl,
  updateGalleryPhoto,
  type GalleryAlbum,
  type GalleryPage,
  type GalleryPhoto,
} from "@/services/gallery.service";

type GalleryPhotoDialogProps = {
  photo: GalleryPhoto;
  albums: GalleryAlbum[];
  onClose: () => void;
  onSaved: (photo: GalleryPhoto) => void;
};

export function GalleryPhotoDialog({
  photo,
  albums,
  onClose,
  onSaved,
}: GalleryPhotoDialogProps) {
  const [titulo, setTitulo] = useState(photo.titulo ?? "");
  const [descricao, setDescricao] = useState(photo.descricao ?? "");
  const [altText, setAltText] = useState(photo.altText ?? "");
  const [albumId, setAlbumId] = useState(String(photo.albumId ?? ""));
  const [ordem, setOrdem] = useState(String(photo.ordem));
  const [publicado, setPublicado] = useState(photo.publicado);
  const [destaque, setDestaque] = useState(photo.destaque);
  const [paginas, setPaginas] = useState<GalleryPage[]>([...photo.paginas]);
  const [submitting, setSubmitting] = useState(false);

  function togglePage(page: GalleryPage) {
    setPaginas((current) =>
      current.includes(page)
        ? current.filter((item) => item !== page)
        : [...current, page]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const destaqueFinal = destaque && paginas.length > 0;
    if (destaque && paginas.length === 0) {
      toast.info("Marque ao menos uma página para manter o destaque.");
    }

    setSubmitting(true);
    try {
      const saved = await updateGalleryPhoto(photo.id, {
        albumId: albumId ? Number(albumId) : undefined,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        altText: altText.trim(),
        ordem: Number(ordem) || 0,
        publicado,
        destaque: destaqueFinal,
        paginas,
      });

      toast.success("Foto atualizada!");
      onSaved(saved);
      onClose();
    } catch (error: unknown) {
      const maybe = error as { response?: { data?: { message?: string } } };
      toast.error(maybe?.response?.data?.message || "Erro ao salvar a foto.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Editar foto" width="2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="sm:w-48">
              <img
                src={galleryImageUrl(photo.thumbnailUrl ?? photo.imagemUrl)}
                alt={photo.altText ?? photo.titulo ?? "Foto da galeria"}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full rounded-admin border border-brand-blue-100 object-cover dark:border-admin-border"
              />
              <p className="mt-2 text-xs text-brand-950/70 dark:text-white/70">
                {photo.largura && photo.altura
                  ? `${photo.largura} × ${photo.altura}px`
                  : "Imagem da galeria"}
              </p>
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="photo-titulo"
                  className="text-sm font-semibold text-brand-950 dark:text-white"
                >
                  Título
                </label>
                <Input
                  id="photo-titulo"
                  value={titulo}
                  onChange={(event) => setTitulo(event.target.value)}
                  placeholder="Título exibido na galeria"
                  className="h-11 rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="photo-album"
                    className="text-sm font-semibold text-brand-950 dark:text-white"
                  >
                    Álbum
                  </label>
                  <select
                    id="photo-album"
                    value={albumId}
                    onChange={(event) => setAlbumId(event.target.value)}
                    className="h-11 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue dark:border-admin-border dark:bg-admin-surface dark:text-white"
                  >
                    {albums.map((album) => (
                      <option key={album.id} value={album.id}>
                        {album.titulo}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="photo-ordem"
                    className="text-sm font-semibold text-brand-950 dark:text-white"
                  >
                    Ordem
                  </label>
                  <Input
                    id="photo-ordem"
                    type="number"
                    min={0}
                    value={ordem}
                    onChange={(event) => setOrdem(event.target.value)}
                    className="h-11 rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="photo-descricao"
              className="text-sm font-semibold text-brand-950 dark:text-white"
            >
              Descrição
            </label>
            <Textarea
              id="photo-descricao"
              value={descricao}
              onChange={(event) => setDescricao(event.target.value)}
              rows={2}
              className="rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="photo-alt"
              className="text-sm font-semibold text-brand-950 dark:text-white"
            >
              Texto alternativo
            </label>
            <Input
              id="photo-alt"
              value={altText}
              onChange={(event) => setAltText(event.target.value)}
              placeholder="Descreva a imagem para acessibilidade"
              className="h-11 rounded-admin border-brand-blue-100 bg-white text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-brand-950 dark:text-white">
              Exibir nas páginas
            </p>
            <div className="flex flex-wrap gap-2">
              {GALLERY_PAGE_OPTIONS.map((option) => {
                const active = paginas.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => togglePage(option.value)}
                    title={option.hint}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-admin border px-3 py-2 text-xs font-semibold transition-colors",
                      active
                        ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
                        : "border-brand-blue-100 bg-white text-brand-950/75 hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:text-white/75"
                    )}
                  >
                    {active && <Check className="size-3.5" />}
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setDestaque((value) => !value)}
              className={cn(
                "flex items-center gap-3 rounded-admin border px-4 py-3 text-left transition-colors",
                destaque
                  ? "border-brand-blue bg-brand-blue-50 dark:border-brand-violet dark:bg-brand-violet/15"
                  : "border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              )}
            >
              <Star
                className={cn(
                  "size-5 shrink-0",
                  destaque
                    ? "fill-brand-blue text-brand-blue dark:fill-brand-300 dark:text-brand-300"
                    : "text-brand-950/60 dark:text-white/60"
                )}
              />
              <span>
                <span className="block text-sm font-semibold text-brand-950 dark:text-white">
                  Destaque no hero
                </span>
                <span className="block text-xs text-brand-950/70 dark:text-white/70">
                  Precisa estar publicado e ter página marcada.
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPublicado((value) => !value)}
              className={cn(
                "flex items-center gap-3 rounded-admin border px-4 py-3 text-left transition-colors",
                publicado
                  ? "border-brand-blue bg-brand-blue-50 dark:border-brand-violet dark:bg-brand-violet/15"
                  : "border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              )}
            >
              <span
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                  publicado
                    ? "bg-brand-blue dark:bg-brand-violet"
                    : "bg-brand-200 dark:bg-white/20"
                )}
              >
                <span
                  className={cn(
                    "size-5 rounded-full bg-white shadow transition-transform",
                    publicado ? "translate-x-5.5" : "translate-x-0.5"
                  )}
                />
              </span>
              <span>
                <span className="block text-sm font-semibold text-brand-950 dark:text-white">
                  Publicada
                </span>
                <span className="block text-xs text-brand-950/70 dark:text-white/70">
                  Fotos despublicadas não aparecem no site.
                </span>
              </span>
            </button>
          </div>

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
              {submitting ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
    </Modal>
  );
}
