import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { usePublishedCases } from "@/hooks/useCases";
import { fileUrl } from "@/services/api";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { ParticleField } from "@/components/effects/ParticleField";

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function ProjectCover({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex size-full items-center justify-center bg-brand-blue-50 px-6 dark:bg-brand-violet/15">
        <span className="line-clamp-2 text-center font-heading text-lg font-semibold text-brand-700 dark:text-white/90">
          {name}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="size-full object-cover transition duration-500 group-hover:scale-105"
    />
  );
}

export function PortfolioSection() {
  const { data, isLoading } = usePublishedCases(0, 3);
  const cases = (data?.content ?? []).slice(0, 3);
  const particlesInteractionRef = useRef<HTMLDivElement>(null);

  if (!isLoading && cases.length === 0) return null;

  return (
    <section className="overflow-x-clip bg-brand-50 px-6 py-24 dark:bg-[#050A20]">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div
            ref={particlesInteractionRef}
            className="relative isolate flex flex-wrap items-end justify-between gap-6"
          >
            <span className="pointer-events-none absolute inset-y-0 left-1/2 w-screen -translate-x-1/2">
              <ParticleField
                density={0.5}
                interactionRef={particlesInteractionRef}
                className="hidden sm:block"
                style={{
                  maskImage:
                    "linear-gradient(to right, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.6) 18%, rgba(0,0,0,0.95) 50%, rgba(0,0,0,0.6) 82%, rgba(0,0,0,0.25) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.6) 18%, rgba(0,0,0,0.95) 50%, rgba(0,0,0,0.6) 82%, rgba(0,0,0,0.25) 100%)",
                  opacity: 0.4,
                }}
              />
            </span>

            <SectionHeading
              editorial
              editorialBackdrop="none"
              align="left"
              eyebrow="Portfólio"
              spectrumDark
              title="Projetos que fazem a diferença."
              subtitle="Uma seleção de sistemas, sites e aplicações que desenvolvemos junto aos nossos clientes."
              className="relative z-10 mb-0 min-w-0 flex-1"
            />

            <Link
              to="/cases"
              className="relative z-10 mb-1 inline-flex items-center gap-2 text-[15px] font-semibold text-brand-700 transition hover:text-brand-800 dark:text-white/90 dark:hover:text-brand-magenta"
            >
              Ver todos os projetos
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>

        {isLoading ? (
          <p className="mt-12 text-base text-text-muted dark:text-white">Carregando...</p>
        ) : (
          <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((item) => (
              <StaggerItem key={item.id} className="h-full">
                <Link
                  to="/cases"
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border-soft bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-violet/50"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-brand-50 dark:bg-brand-navy">
                    <ProjectCover
                      src={item.imagemCapa ? fileUrl(item.imagemCapa) : ""}
                      name={item.nomeProjeto}
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    {item.tags?.[0] && (
                      <span className="w-fit rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700 dark:bg-brand-violet/20 dark:text-white/90">
                        {item.tags[0].nome}
                      </span>
                    )}

                    <h3 className="mt-4 font-heading text-xl font-semibold text-brand-950 dark:text-white">
                      {item.nomeProjeto}
                    </h3>

                    {item.cliente && (
                      <p className="mt-1 text-sm text-text-muted dark:text-white">
                        {item.cliente}
                      </p>
                    )}

                    <p className="mt-3 line-clamp-2 text-base leading-6 text-text-muted dark:text-white">
                      {stripHtml(item.descricao)}
                    </p>

                    {item.tags?.length > 1 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag.id}
                            className="rounded-md bg-brand-50 px-2 py-1 text-sm text-brand-700 dark:bg-brand-magenta/15 dark:text-white/90"
                          >
                            {tag.nome}
                          </span>
                        ))}
                      </div>
                    )}

                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[15px] font-semibold text-brand-700 transition group-hover:text-brand-800 dark:text-white/90 dark:group-hover:text-brand-magenta">
                      Conhecer projeto
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
