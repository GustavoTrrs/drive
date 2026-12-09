import { GalleryImage } from "@/components/shared/GalleryImage";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { useGalleryPage } from "@/hooks/useGallery";
import type { GalleryPage } from "@/services/gallery.service";

type GallerySectionProps = {
  page: GalleryPage;
  title?: string;
  subtitle?: string;
  limit?: number;
};

export function GallerySection({
  page,
  title = "Nossos momentos",
  subtitle = "Registros da equipe D3TEC em eventos, projetos e bastidores.",
  limit = 6,
}: GallerySectionProps) {
  const { data } = useGalleryPage(page);
  const photos = (data?.gallery ?? []).slice(0, limit);

  if (photos.length === 0) {
    return null;
  }

  return (
    <section className="bg-brand-50 px-6 py-24 dark:bg-brand-navy">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            editorial
            editorialBackdrop="hex"
            align="center"
            accent="blue"
            spectrumDark
            eyebrow="Galeria"
            title={title}
            subtitle={subtitle}
          />
        </Reveal>

        <Stagger className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <StaggerItem key={photo.id}>
              <figure className="group overflow-hidden rounded-3xl border border-brand-blue-100 bg-white shadow-card dark:border-brand-violet/30 dark:bg-white/[0.04]">
                <div className="overflow-hidden">
                  <GalleryImage
                    photo={photo}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                {photo.titulo && (
                  <figcaption className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="min-w-0 truncate text-sm font-semibold text-brand-950 dark:text-white">
                      {photo.titulo}
                    </span>
                    {photo.albumTitulo && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-blue dark:text-brand-300">
                        {photo.albumTitulo}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
