import { useRef, useState } from "react";
import type { DragEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Album,
  Check,
  ImageIcon,
  Images,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { cn } from "@/lib/utils";
import {
  prepareGalleryFile,
  validateGalleryFile,
} from "@/lib/galleryUpload";
import {
  GALLERY_PAGE_OPTIONS,
  deleteGalleryAlbum,
  deleteGalleryPhoto,
  galleryImageUrl,
  getGalleryAlbums,
  getGalleryPhotos,
  updateGalleryPhoto,
  uploadGalleryPhotos,
  type GalleryAlbum,
  type GalleryPage,
  type GalleryPhoto,
  type GalleryPhotoUpdatePayload,
} from "@/services/gallery.service";
import { GalleryAlbumDialog } from "./components/GalleryAlbumDialog";
import { GalleryPhotoCard } from "./components/GalleryPhotoCard";
import { GalleryPhotoDialog } from "./components/GalleryPhotoDialog";

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

export default function AdminGalleryPage() {
  const queryClient = useQueryClient();

  const [selectedAlbumOverride, setSelectedAlbumOverride] = useState<number | null>(
    null
  );
  const [albumDialogOpen, setAlbumDialogOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<GalleryAlbum | null>(null);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);
  const [deleteAlbumTarget, setDeleteAlbumTarget] = useState<GalleryAlbum | null>(null);
  const [deletePhotoTarget, setDeletePhotoTarget] = useState<GalleryPhoto | null>(null);
  const [busyPhotoId, setBusyPhotoId] = useState<number | null>(null);

  const [uploadPages, setUploadPages] = useState<GalleryPage[]>([]);
  const [uploadDestaque, setUploadDestaque] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const albumsQuery = useQuery({
    queryKey: ["admin-gallery-albums"],
    queryFn: getGalleryAlbums,
  });
  const albums = albumsQuery.data ?? [];

  const selectedAlbumId =
    selectedAlbumOverride &&
    albums.some((album) => album.id === selectedAlbumOverride)
      ? selectedAlbumOverride
      : (albums[0]?.id ?? null);

  const photosQuery = useQuery({
    queryKey: ["admin-gallery-photos", selectedAlbumId],
    queryFn: () => getGalleryPhotos(selectedAlbumId ?? undefined),
    enabled: selectedAlbumId !== null,
  });
  const photos = photosQuery.data ?? [];

  const selectedAlbum =
    albums.find((album) => album.id === selectedAlbumId) ?? null;

  function invalidateGallery(albumId: number | null = selectedAlbumId) {
    void queryClient.invalidateQueries({ queryKey: ["admin-gallery-albums"] });
    if (albumId !== null) {
      void queryClient.invalidateQueries({
        queryKey: ["admin-gallery-photos", albumId],
      });
    }
    void queryClient.invalidateQueries({ queryKey: ["gallery"] });
  }

  function openCreateAlbum() {
    setEditingAlbum(null);
    setAlbumDialogOpen(true);
  }

  function openEditAlbum(album: GalleryAlbum) {
    setEditingAlbum(album);
    setAlbumDialogOpen(true);
  }

  function handleAlbumSaved(saved: GalleryAlbum) {
    setSelectedAlbumOverride(saved.id);
    invalidateGallery(saved.id);
  }

  async function confirmDeleteAlbum() {
    if (!deleteAlbumTarget) return;
    const target = deleteAlbumTarget;
    try {
      await deleteGalleryAlbum(target.id);
      toast.success("Álbum excluído!");
      setDeleteAlbumTarget(null);
      if (selectedAlbumOverride === target.id) {
        setSelectedAlbumOverride(null);
      }
      void queryClient.invalidateQueries({ queryKey: ["admin-gallery-albums"] });
      void queryClient.invalidateQueries({ queryKey: ["gallery"] });
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao excluir o álbum."));
    }
  }

  async function handlePhotoUpdate(
    id: number,
    payload: GalleryPhotoUpdatePayload
  ) {
    const current = photos.find((photo) => photo.id === id);
    const nextPages = payload.paginas ?? current?.paginas ?? [];
    const nextPayload: GalleryPhotoUpdatePayload = { ...payload };

    if (payload.destaque === true && nextPages.length === 0) {
      toast.info("Marque ao menos uma página antes de destacar esta foto.");
      return;
    }

    if (payload.paginas !== undefined && payload.paginas.length === 0) {
      nextPayload.destaque = false;
    }

    setBusyPhotoId(id);
    try {
      const updated = await updateGalleryPhoto(id, nextPayload);

      if (updated.albumId !== selectedAlbumId) {
        invalidateGallery(selectedAlbumId);
        invalidateGallery(updated.albumId);
      } else {
        queryClient.setQueryData<GalleryPhoto[]>(
          ["admin-gallery-photos", selectedAlbumId],
          (currentPhotos) =>
            currentPhotos?.map((photo) =>
              photo.id === id ? updated : photo
            ) ?? currentPhotos
        );
        void queryClient.invalidateQueries({
          queryKey: ["admin-gallery-photos", selectedAlbumId],
        });
      }

      if (
        payload.paginas !== undefined &&
        payload.paginas.length === 0 &&
        current?.destaque
      ) {
        toast.info("O destaque foi removido porque a foto não está em nenhuma página.");
      }
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao atualizar a foto."));
    } finally {
      setBusyPhotoId(null);
    }
  }

  async function confirmDeletePhoto() {
    if (!deletePhotoTarget) return;
    const target = deletePhotoTarget;
    try {
      await deleteGalleryPhoto(target.id);
      toast.success("Foto excluída!");
      setDeletePhotoTarget(null);
      invalidateGallery();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao excluir a foto."));
    }
  }

  function toggleUploadPage(page: GalleryPage) {
    setUploadPages((current) =>
      current.includes(page)
        ? current.filter((item) => item !== page)
        : [...current, page]
    );
  }

  async function handleFiles(fileList: FileList | File[]) {
    if (!selectedAlbumId) {
      toast.error("Crie ou selecione um álbum antes de enviar fotos.");
      return;
    }

    const files = Array.from(fileList);
    if (files.length === 0) return;

    const valid: File[] = [];
    for (const file of files) {
      const error = validateGalleryFile(file);
      if (error) {
        toast.error(error);
      } else {
        valid.push(file);
      }
    }
    if (valid.length === 0) return;

    setUploading(true);
    let uploadedCount = 0;
    const destaqueFinal = uploadDestaque && uploadPages.length > 0;

    if (uploadDestaque && uploadPages.length === 0) {
      toast.info(
        "Marque Home, Sobre ou Equipe para aplicar o destaque aos novos envios."
      );
    }

    try {
      for (const [index, file] of valid.entries()) {
        const position = index + 1;

        let prepared: File;
        try {
          setUploadMessage(`Preparando ${position} de ${valid.length}...`);
          prepared = await prepareGalleryFile(file);
        } catch {
          toast.error(`Não foi possível converter "${file.name}".`);
          continue;
        }

        try {
          setUploadMessage(`Enviando ${position} de ${valid.length}...`);
          const [photo] = await uploadGalleryPhotos(selectedAlbumId, [prepared]);
          if (!photo) continue;

          uploadedCount += 1;

          if (uploadPages.length > 0) {
            try {
              await updateGalleryPhoto(photo.id, {
                paginas: uploadPages,
                destaque: destaqueFinal,
              });
            } catch {
              toast.error(
                `A foto "${file.name}" foi enviada, mas não foi possível aplicar páginas e destaque.`
              );
            }
          }
        } catch (error: unknown) {
          toast.error(getErrorMessage(error, `Erro ao enviar "${file.name}".`));
        }
      }

      if (uploadedCount > 0) {
        toast.success(
          uploadedCount === 1
            ? "Foto enviada com sucesso!"
            : `${uploadedCount} fotos enviadas com sucesso!`
        );
        invalidateGallery();
      }
    } finally {
      setUploading(false);
      setUploadMessage("");
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (uploading) return;
    void handleFiles(event.dataTransfer.files);
  }

  const totalPhotos = albums.reduce((total, album) => total + album.totalFotos, 0);
  const albumsLoading = albumsQuery.isLoading;
  const albumsError = albumsQuery.isError;
  const photosLoading = photosQuery.isLoading;
  const photosError = photosQuery.isError;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-blue dark:text-brand-300">
            <Images className="size-3.5" />
            Conteúdo
          </span>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Galeria
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
            Organize as fotos por álbum e escolha em quais páginas elas aparecem.
            Fotos marcadas como destaque vão para os heroes.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateAlbum}
          className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
        >
          <Plus className="size-4" />
          Novo álbum
        </button>
      </div>

      {albumsError && (
        <div className="mb-6 rounded-admin border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          Não foi possível carregar os álbuns. Verifique se a API está online e
          tente novamente.
        </div>
      )}

      {albumsLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-48 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : albums.length === 0 ? (
        <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
          <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
            <Album className="size-6" />
          </span>
          <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Nenhum álbum cadastrado
          </p>
          <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
            Crie o primeiro álbum para começar a enviar fotos.
          </p>
          <button
            type="button"
            onClick={openCreateAlbum}
            className="mt-5 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            <Plus className="size-4" />
            Criar álbum
          </button>
        </div>
      ) : (
        <>
          <section aria-label="Álbuns" className="mb-8">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                Álbuns
              </h2>
              <p className="text-xs font-medium text-brand-950/70 dark:text-white/70">
                {albums.length} {albums.length === 1 ? "álbum" : "álbuns"} ·{" "}
                {totalPhotos} {totalPhotos === 1 ? "foto" : "fotos"}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {albums.map((album) => {
                const selected = album.id === selectedAlbumId;
                return (
                  <div
                    key={album.id}
                    className={cn(
                      "relative overflow-hidden rounded-admin border bg-white shadow-card transition-colors dark:bg-admin-surface",
                      selected
                        ? "border-brand-blue ring-2 ring-brand-blue/20 dark:border-brand-violet dark:ring-brand-violet/25"
                        : "border-brand-blue-100 hover:border-brand-blue-200 dark:border-admin-border dark:hover:border-brand-magenta/50"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedAlbumOverride(album.id)}
                      className="block w-full text-left"
                    >
                      <div className="relative aspect-[16/9] overflow-hidden bg-brand-blue-50 dark:bg-admin-surface-hover">
                        {album.capaUrl ? (
                          <img
                            src={galleryImageUrl(album.capaUrl)}
                            alt={`Capa do álbum ${album.titulo}`}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-brand-950/35 dark:text-white/35">
                            <ImageIcon className="size-7" />
                          </span>
                        )}
                        <span className="absolute bottom-2 left-2 rounded-admin bg-brand-navy/85 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">
                          {album.totalFotos}{" "}
                          {album.totalFotos === 1 ? "foto" : "fotos"}
                        </span>
                        {!album.ativo && (
                          <span className="absolute bottom-2 right-2 rounded-admin bg-brand-950/85 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                            Inativo
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 pr-20">
                        <p className="truncate font-heading text-sm font-semibold text-brand-950 dark:text-white">
                          {album.titulo}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-brand-950/65 dark:text-white/65">
                          {album.descricao || "Sem descrição"}
                        </p>
                      </div>
                    </button>

                    <div className="absolute right-2 top-2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditAlbum(album)}
                        aria-label={`Editar álbum ${album.titulo}`}
                        title="Editar álbum"
                        className="flex size-8 items-center justify-center rounded-admin border border-white/70 bg-white/90 text-brand-950/70 shadow-sm backdrop-blur transition-colors hover:text-brand-blue dark:border-white/15 dark:bg-brand-navy/80 dark:text-white/70 dark:hover:text-brand-300"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteAlbumTarget(album)}
                        aria-label={`Excluir álbum ${album.titulo}`}
                        title="Excluir álbum"
                        className="flex size-8 items-center justify-center rounded-admin border border-white/70 bg-white/90 text-brand-950/70 shadow-sm backdrop-blur transition-colors hover:text-red-600 dark:border-white/15 dark:bg-brand-navy/80 dark:text-white/70 dark:hover:text-red-400"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {selectedAlbum && (
            <section aria-label="Fotos do álbum" className="space-y-5">
              <div className="flex flex-col gap-3 rounded-admin border border-brand-blue-100 bg-white px-5 py-4 shadow-card dark:border-admin-border dark:bg-admin-surface sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-heading text-xl font-semibold text-brand-950 dark:text-white">
                      {selectedAlbum.titulo}
                    </h2>
                    <span
                      className={cn(
                        "rounded-admin border px-2.5 py-0.5 text-xs font-semibold",
                        selectedAlbum.ativo
                          ? "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200"
                          : "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300"
                      )}
                    >
                      {selectedAlbum.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                  {selectedAlbum.descricao && (
                    <p className="mt-1 line-clamp-2 text-sm text-brand-950/75 dark:text-white/75">
                      {selectedAlbum.descricao}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openEditAlbum(selectedAlbum)}
                  className="inline-flex w-fit shrink-0 items-center gap-2 rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950/80 transition-colors hover:border-brand-blue hover:text-brand-blue dark:border-admin-border dark:text-white/80 dark:hover:text-brand-300"
                >
                  <Pencil className="size-4" />
                  Editar álbum
                </button>
              </div>

              <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-brand-950 dark:text-white">
                      Enviar fotos
                    </h3>
                    <p className="mt-0.5 text-xs text-brand-950/70 dark:text-white/70">
                      Selecione várias imagens. HEIC do iPhone é convertido
                      automaticamente.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-brand-950/60 dark:text-white/60">
                    Até 10 MB por foto
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Área de envio de fotos"
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (!uploading) setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "rounded-admin border-2 border-dashed px-6 py-8 text-center transition-colors",
                    dragging
                      ? "border-brand-blue bg-brand-blue-50 dark:border-brand-violet dark:bg-brand-violet/10"
                      : "border-brand-blue-100 bg-brand-blue-50/40 dark:border-admin-border dark:bg-admin-surface-hover"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                    multiple
                    aria-label="Selecionar fotos para upload"
                    className="sr-only"
                    onChange={(event) => {
                      if (event.target.files) void handleFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />

                  {uploading ? (
                    <div className="flex flex-col items-center gap-2 text-brand-950 dark:text-white">
                      <Loader2 className="size-7 animate-spin text-brand-blue dark:text-brand-300" />
                      <p className="text-sm font-semibold">
                        {uploadMessage || "Enviando fotos..."}
                      </p>
                      <p className="text-xs text-brand-950/65 dark:text-white/65">
                        Não feche esta página enquanto o envio termina.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <UploadCloud className="size-8 text-brand-blue dark:text-brand-300" />
                      <p className="text-sm font-semibold text-brand-950 dark:text-white">
                        Arraste as fotos aqui ou escolha no computador
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-1 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                      >
                        <Plus className="size-4" />
                        Escolher fotos
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-950/60 dark:text-white/60">
                      Páginas dos novos envios
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {GALLERY_PAGE_OPTIONS.map((option) => {
                        const active = uploadPages.includes(option.value);
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => toggleUploadPage(option.value)}
                            disabled={uploading}
                            title={option.hint}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-admin border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50",
                              active
                                ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
                                : "border-brand-blue-100 bg-white text-brand-950/70 hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:text-white/70"
                            )}
                          >
                            {active && <Check className="size-3.5" />}
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setUploadDestaque((value) => !value)}
                    disabled={uploading}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-admin border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50",
                      uploadDestaque
                        ? "border-brand-blue bg-brand-blue-50 text-brand-blue dark:border-brand-violet/60 dark:bg-brand-violet/15 dark:text-brand-300"
                        : "border-brand-blue-100 bg-white text-brand-950/70 hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:text-white/70"
                    )}
                  >
                    <Star
                      className={cn("size-3.5", uploadDestaque && "fill-current")}
                    />
                    Marcar envios como destaque
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <h3 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                    Fotos do álbum
                  </h3>
                  <span className="text-xs font-medium text-brand-950/60 dark:text-white/60">
                    {photos.length} {photos.length === 1 ? "foto" : "fotos"}
                  </span>
                </div>

                {photosLoading ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-72 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
                      />
                    ))}
                  </div>
                ) : photosError ? (
                  <div className="rounded-admin border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
                    Não foi possível carregar as fotos deste álbum.
                  </div>
                ) : photos.length === 0 ? (
                  <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
                    <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                      <ImageIcon className="size-6" />
                    </span>
                    <p className="mt-4 font-heading text-base font-semibold text-brand-950 dark:text-white">
                      Este álbum ainda não tem fotos
                    </p>
                    <p className="mt-1 text-sm text-brand-950/75 dark:text-white/75">
                      Use a área de envio acima para adicionar as primeiras
                      imagens.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {photos.map((photo) => (
                      <GalleryPhotoCard
                        key={photo.id}
                        photo={photo}
                        busy={busyPhotoId === photo.id}
                        onUpdate={handlePhotoUpdate}
                        onEdit={() => {
                          setEditingPhoto(photo);
                          setPhotoDialogOpen(true);
                        }}
                        onDelete={() => setDeletePhotoTarget(photo)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}

      {albumDialogOpen && (
        <GalleryAlbumDialog
          album={editingAlbum}
          onClose={() => setAlbumDialogOpen(false)}
          onSaved={handleAlbumSaved}
        />
      )}

      {photoDialogOpen && editingPhoto && (
        <GalleryPhotoDialog
          photo={editingPhoto}
          albums={albums}
          onClose={() => setPhotoDialogOpen(false)}
          onSaved={(saved) => {
            setEditingPhoto(null);
            invalidateGallery(selectedAlbumId);
            if (saved.albumId !== selectedAlbumId) {
              invalidateGallery(saved.albumId);
            }
          }}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteAlbumTarget}
        onClose={() => setDeleteAlbumTarget(null)}
        onConfirm={confirmDeleteAlbum}
        title="Excluir álbum"
        message={
          deleteAlbumTarget?.totalFotos
            ? `O álbum "${deleteAlbumTarget.titulo}" possui fotos. Exclua as fotos antes de remover o álbum.`
            : `Tem certeza que deseja excluir o álbum "${deleteAlbumTarget?.titulo}"?`
        }
      />

      <ConfirmModal
        isOpen={!!deletePhotoTarget}
        onClose={() => setDeletePhotoTarget(null)}
        onConfirm={confirmDeletePhoto}
        title="Excluir foto"
        message={`Tem certeza que deseja excluir a foto "${deletePhotoTarget?.titulo ?? "sem título"}"?`}
      />
    </div>
  );
}
