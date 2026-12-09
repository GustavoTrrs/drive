import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Download,
  ExternalLink,
  ImageOff,
  Images,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  galleryImageUrl,
  getGalleryAlbums,
  getGalleryPhotos,
  type GalleryPhoto,
} from "@/services/gallery.service";

function fileNameFor(photo: GalleryPhoto) {
  const base =
    (photo.titulo ?? photo.albumTitulo ?? `foto-${photo.id}`)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9-_ ]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase() || `foto-${photo.id}`;
  const extension =
    photo.imagemUrl.match(/\.([a-zA-Z0-9]{2,5})(?:\?|$)/)?.[1] ?? "jpg";
  return `${base}.${extension}`;
}

async function downloadPhoto(photo: GalleryPhoto) {
  const url = galleryImageUrl(photo.imagemUrl);

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Não foi possível baixar a foto.");
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = fileNameFor(photo);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
    toast.success("Download iniciado.");
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

function dimensions(photo: GalleryPhoto) {
  if (!photo.largura || !photo.altura) return null;
  return `${photo.largura} × ${photo.altura}`;
}

function PhotoSkeletonGrid() {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      aria-busy="true"
    >
      {Array.from({ length: 10 }).map((_, index) => (
        <div
          key={index}
          className="h-44 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
        />
      ))}
    </div>
  );
}

export function FilesGallerySection() {
  const [albumId, setAlbumId] = useState<number | null>(null);
  const [preview, setPreview] = useState<GalleryPhoto | null>(null);

  const albumsQuery = useQuery({
    queryKey: ["gallery", "albums"],
    queryFn: getGalleryAlbums,
  });

  const photosQuery = useQuery({
    queryKey: ["gallery", "photos", albumId],
    queryFn: () => getGalleryPhotos(albumId ?? undefined),
  });

  const albums = albumsQuery.data ?? [];
  const photos = photosQuery.data ?? [];
  const totalPhotos = albums.reduce((sum, album) => sum + album.totalFotos, 0);

  const previewDimensions = preview ? dimensions(preview) : null;

  return (
    <section className="space-y-4" aria-label="Galeria de fotos">
      <div className="rounded-admin border border-brand-blue-100 bg-white p-3 shadow-card dark:border-admin-border dark:bg-admin-surface">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex min-w-0 flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filtrar fotos por álbum"
          >
            <button
              type="button"
              role="tab"
              aria-selected={albumId === null}
              onClick={() => setAlbumId(null)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-admin px-3 py-1.5 text-xs font-semibold transition-colors",
                albumId === null
                  ? "bg-brand-blue text-white dark:bg-brand-violet"
                  : "border border-brand-blue-100 text-brand-950/70 hover:border-brand-blue-200 hover:text-brand-950 dark:border-admin-border dark:text-white/70 dark:hover:text-white"
              )}
            >
              Todos
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-bold leading-none dark:bg-white/15">
                {totalPhotos}
              </span>
            </button>

            {albums.map((album) => (
              <button
                key={album.id}
                type="button"
                role="tab"
                aria-selected={albumId === album.id}
                onClick={() => setAlbumId(album.id)}
                className={cn(
                  "inline-flex max-w-full items-center gap-1.5 rounded-admin px-3 py-1.5 text-xs font-semibold transition-colors",
                  albumId === album.id
                    ? "bg-brand-blue text-white dark:bg-brand-violet"
                    : "border border-brand-blue-100 text-brand-950/70 hover:border-brand-blue-200 hover:text-brand-950 dark:border-admin-border dark:text-white/70 dark:hover:text-white"
                )}
              >
                <span className="truncate">{album.titulo}</span>
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-bold leading-none dark:bg-white/15">
                  {album.totalFotos}
                </span>
              </button>
            ))}
          </div>

          <Link
            to="/admin/galeria"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-admin border border-brand-blue-100 px-3 py-1.5 text-xs font-semibold text-brand-blue transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-admin-border dark:text-brand-200 dark:hover:border-brand-magenta/50 dark:hover:bg-admin-surface-hover"
          >
            <ExternalLink className="size-3.5" />
            Abrir na galeria
          </Link>
        </div>
      </div>

      {albumsQuery.isError ? (
        <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
          <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Não foi possível carregar a galeria
          </p>
          <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">
            Verifique a conexão e tente novamente.
          </p>
          <Button
            type="button"
            onClick={() => {
              void albumsQuery.refetch();
              void photosQuery.refetch();
            }}
            className="mt-4 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep"
          >
            <RefreshCw className="size-4" />
            Tentar novamente
          </Button>
        </div>
      ) : albumsQuery.isLoading || photosQuery.isLoading ? (
        <PhotoSkeletonGrid />
      ) : albums.length === 0 ? (
        <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
          <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
            <Images className="size-6" />
          </span>
          <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Nenhum álbum na galeria
          </p>
          <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">
            As fotos enviadas na Galeria aparecem aqui automaticamente.
          </p>
        </div>
      ) : photosQuery.isError ? (
        <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
          <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Não foi possível carregar as fotos
          </p>
          <Button
            type="button"
            onClick={() => void photosQuery.refetch()}
            className="mt-4 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep"
          >
            <RefreshCw className="size-4" />
            Tentar novamente
          </Button>
        </div>
      ) : photos.length === 0 ? (
        <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 px-6 py-12 text-center dark:border-admin-border dark:bg-admin-surface/60">
          <ImageOff className="mx-auto size-7 text-brand-950/35 dark:text-white/35" />
          <p className="mt-3 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Nenhuma foto neste álbum
          </p>
          <p className="mt-1 text-sm text-brand-950/60 dark:text-white/60">
            Envie fotos pela tela da Galeria para vê-las aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {photos.map((photo) => {
            const thumbnail =
              galleryImageUrl(photo.thumbnailUrl ?? photo.imagemUrl) ||
              galleryImageUrl(photo.imagemUrl);

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setPreview(photo)}
                aria-label={`Ver ${photo.titulo ?? "foto"}`}
                className="group overflow-hidden rounded-admin border border-brand-blue-100 bg-white text-left shadow-card transition-colors hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-brand-blue-50 dark:bg-admin-surface-soft">
                  <img
                    src={thumbnail}
                    alt={photo.altText ?? photo.titulo ?? "Foto da galeria"}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {photo.destaque && (
                    <span className="absolute left-2 top-2 rounded-admin bg-amber-400/95 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-950">
                      Destaque
                    </span>
                  )}
                  {!photo.publicado && (
                    <span className="absolute right-2 top-2 rounded-admin bg-brand-navy/85 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                      Oculto
                    </span>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="truncate text-sm font-medium text-brand-950 dark:text-white">
                    {photo.titulo ?? "Sem título"}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-brand-950/55 dark:text-white/55">
                    {photo.albumTitulo ?? "Sem álbum"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={!!preview}
        onClose={() => setPreview(null)}
        width="4xl"
        title={preview?.titulo ?? "Foto da galeria"}
      >
        {preview && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-admin bg-brand-blue-50 dark:bg-admin-surface-soft">
              <img
                src={galleryImageUrl(preview.imagemUrl)}
                alt={preview.altText ?? preview.titulo ?? "Foto da galeria"}
                className="mx-auto max-h-[60vh] w-auto object-contain"
              />
            </div>

            <div className="space-y-1 text-sm text-brand-950/70 dark:text-white/70">
              <p className="font-medium text-brand-950 dark:text-white">
                {preview.albumTitulo ?? "Sem álbum"}
                {previewDimensions ? ` · ${previewDimensions}` : ""}
              </p>
              {preview.descricao && <p>{preview.descricao}</p>}
              <p className="text-xs">
                {preview.publicado ? "Publicada no site" : "Oculta no site"}
                {preview.destaque ? " · Destaque" : ""}
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => void downloadPhoto(preview)}
                className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
              >
                <Download className="size-4" />
                Baixar
              </Button>
              <Link
                to="/admin/galeria"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                <ExternalLink className="size-4" />
                Abrir na galeria
              </Link>
            </div>
          </div>
        )}
      </Modal>

      {photosQuery.isFetching && !photosQuery.isLoading && (
        <p className="flex items-center justify-center gap-2 text-xs text-brand-950/50 dark:text-white/50">
          <Loader2 className="size-3.5 animate-spin" />
          Atualizando fotos...
        </p>
      )}
    </section>
  );
}
