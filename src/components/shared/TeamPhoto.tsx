import { cn } from "@/lib/utils";

const photos = {
  grupo: {
    base: "/imgs/equipe/equipe-d3tec-porto-2026-grupo",
    width: 1600,
    height: 1059,
  },
  comemoracao: {
    base: "/imgs/equipe/equipe-d3tec-porto-2026-comemoracao",
    width: 1600,
    height: 1059,
  },
  evento: {
    base: "/imgs/equipe/equipe-d3tec-porto-2026-03",
    width: 1600,
    height: 1200,
  },
} as const;

type TeamPhotoName = keyof typeof photos;

type TeamPhotoProps = {
  name: TeamPhotoName;
  alt: string;
  className?: string;
  sizes?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function TeamPhoto({
  name,
  alt,
  className,
  sizes = "100vw",
  loading = "lazy",
  fetchPriority = "auto",
}: TeamPhotoProps) {
  const photo = photos[name];

  return (
    <img
      src={`${photo.base}-1600.webp`}
      srcSet={`${photo.base}-800.webp 800w, ${photo.base}-1600.webp 1600w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      className={cn("block w-full object-cover", className)}
    />
  );
}
