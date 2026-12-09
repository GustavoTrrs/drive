import { cn } from "@/lib/utils";
import {
  galleryImageUrl,
  type GalleryPhoto,
} from "@/services/gallery.service";

type GalleryImageProps = {
  photo: GalleryPhoto;
  alt?: string;
  className?: string;
  sizes?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function GalleryImage({
  photo,
  alt,
  className,
  sizes = "100vw",
  loading = "lazy",
  fetchPriority = "auto",
}: GalleryImageProps) {
  const imageUrl = galleryImageUrl(photo.imagemUrl);
  const thumbnailUrl = photo.thumbnailUrl
    ? galleryImageUrl(photo.thumbnailUrl)
    : null;

  return (
    <img
      src={imageUrl}
      srcSet={
        thumbnailUrl ? `${thumbnailUrl} 800w, ${imageUrl} 1600w` : undefined
      }
      sizes={sizes}
      width={photo.largura ?? undefined}
      height={photo.altura ?? undefined}
      alt={alt ?? photo.altText ?? photo.titulo ?? "Foto da D3TEC"}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      className={cn("block w-full object-cover", className)}
    />
  );
}
