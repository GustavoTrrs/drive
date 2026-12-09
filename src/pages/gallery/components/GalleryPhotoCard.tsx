import { Check, ImageOff, Pencil, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  GALLERY_PAGE_OPTIONS,
  galleryImageUrl,
  type GalleryPage,
  type GalleryPhoto,
  type GalleryPhotoUpdatePayload,
} from "@/services/gallery.service";

type GalleryPhotoCardProps = {
  photo: GalleryPhoto;
  busy: boolean;
  onUpdate: (id: number, payload: GalleryPhotoUpdatePayload) => Promise<void>;
  onEdit: () => void;
  onDelete: () => void;
};

export function GalleryPhotoCard({
  photo,
  busy,
  onUpdate,
  onEdit,
  onDelete,
}: GalleryPhotoCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = galleryImageUrl(photo.thumbnailUrl ?? photo.imagemUrl);

  function togglePage(page: GalleryPage) {
    const next = photo.paginas.includes(page)
      ? photo.paginas.filter((item) => item !== page)
      : [...photo.paginas, page];
    void onUpdate(photo.id, { paginas: next });
  }

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-admin border border-brand-blue-100 bg-white shadow-card transition-opacity dark:border-admin-border dark:bg-admin-surface",
        busy && "pointer-events-none opacity-60"
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-blue-50 dark:bg-admin-surface-hover">
        {imageFailed ? (
          <span className="flex size-full items-center justify-center text-brand-950/40 dark:text-white/40">
            <ImageOff className="size-8" />
          </span>
        ) : (
          <img
            src={imageUrl}
            alt={photo.altText ?? photo.titulo ?? "Foto da galeria"}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}

        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
          {photo.destaque && (
            <span className="inline-flex items-center gap-1 rounded-admin bg-brand-blue px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow dark:bg-brand-violet">
              <Star className="size-3 fill-current" />
              Destaque
            </span>
          )}
          {!photo.publicado && (
            <span className="rounded-admin bg-brand-950/85 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
              Oculta
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => void onUpdate(photo.id, { destaque: !photo.destaque })}
          aria-label={photo.destaque ? "Remover destaque" : "Marcar como destaque"}
          title={photo.destaque ? "Remover destaque" : "Marcar como destaque"}
          className={cn(
            "absolute right-2 top-2 flex size-8 items-center justify-center rounded-admin border shadow-sm backdrop-blur transition-colors",
            photo.destaque
              ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
              : "border-white/70 bg-white/90 text-brand-950/70 hover:text-brand-blue dark:border-white/15 dark:bg-brand-navy/80 dark:text-white/70 dark:hover:text-brand-300"
          )}
        >
          <Star className={cn("size-4", photo.destaque && "fill-current")} />
        </button>
      </div>

      <div className="space-y-3 p-3.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-brand-950 dark:text-white">
            {photo.titulo || "Sem título"}
          </p>
          <p className="mt-0.5 truncate text-xs text-brand-950/65 dark:text-white/65">
            {photo.albumTitulo ?? "Sem álbum"}
            {photo.largura && photo.altura
              ? ` · ${photo.largura} × ${photo.altura}`
              : ""}
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-950/55 dark:text-white/55">
            Páginas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {GALLERY_PAGE_OPTIONS.map((option) => {
              const active = photo.paginas.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => togglePage(option.value)}
                  title={option.hint}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-admin border px-2 py-1 text-[11px] font-semibold transition-colors",
                    active
                      ? "border-brand-blue bg-brand-blue-50 text-brand-blue dark:border-brand-violet/60 dark:bg-brand-violet/20 dark:text-brand-300"
                      : "border-brand-blue-100 bg-white text-brand-950/55 hover:border-brand-blue-200 hover:text-brand-950 dark:border-admin-border dark:bg-transparent dark:text-white/55 dark:hover:text-white"
                  )}
                >
                  {active && <Check className="size-3" />}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-brand-blue-100 pt-3 dark:border-admin-border">
          <button
            type="button"
            onClick={() => void onUpdate(photo.id, { publicado: !photo.publicado })}
            aria-label={photo.publicado ? "Despublicar foto" : "Publicar foto"}
            className="inline-flex items-center gap-2 text-xs font-semibold text-brand-950/70 transition-colors hover:text-brand-950 dark:text-white/70 dark:hover:text-white"
          >
            <span
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
                photo.publicado
                  ? "bg-brand-blue dark:bg-brand-violet"
                  : "bg-brand-200 dark:bg-white/20"
              )}
            >
              <span
                className={cn(
                  "size-4 rounded-full bg-white shadow transition-transform",
                  photo.publicado ? "translate-x-4.5" : "translate-x-0.5"
                )}
              />
            </span>
            {photo.publicado ? "Publicada" : "Oculta"}
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onEdit}
              aria-label="Editar foto"
              title="Editar foto"
              className="flex size-8 items-center justify-center rounded-admin text-brand-950/70 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label="Excluir foto"
              title="Excluir foto"
              className="flex size-8 items-center justify-center rounded-admin text-brand-950/70 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-white/70 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
