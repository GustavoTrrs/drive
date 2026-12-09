import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { ConstellationGrid } from "@/components/effects/ConstellationGrid";
import { GalleryImage } from "@/components/shared/GalleryImage";
import { TeamPhoto } from "@/components/shared/TeamPhoto";
import { useGalleryPage } from "@/hooks/useGallery";
import { HeroTrident } from "./HeroTrident";

export function HeroHome() {
  const { data } = useGalleryPage("HOME");
  const heroPhotos = data?.hero ?? [];
  const hasDynamicHero = heroPhotos.length > 0;
  const mainHero = heroPhotos[0] ?? null;
  const secondaryHero = heroPhotos[1] ?? null;
  const albumLabel = mainHero?.albumTitulo ?? "Porto · 2026";

  return (
    <section className="relative isolate overflow-hidden bg-white px-6 pb-28 pt-24 dark:bg-brand-navy sm:pb-36 sm:pt-32">
      <ConstellationGrid density={0.9} />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-white/70 via-white/10 to-transparent dark:from-brand-navy/85 dark:via-brand-navy/25"
      />

      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-[48%] opacity-[0.14] lg:block">
        <div className="relative h-full w-full">
          <HeroTrident />
        </div>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <Stagger>
          <StaggerItem>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                {
                  label: "Tecnologia",
                  darkTone:
                    "dark:border-brand-electric/60 dark:bg-brand-electric/10",
                },
                {
                  label: "Desenvolvimento",
                  darkTone:
                    "dark:border-brand-violet/60 dark:bg-brand-violet/10",
                },
                {
                  label: "Resultados",
                  darkTone:
                    "dark:border-brand-magenta/60 dark:bg-brand-magenta/10",
                },
              ].map(({ label, darkTone }) => (
                <span
                  key={label}
                  className={`inline-flex items-center whitespace-nowrap border border-brand-blue-200 bg-white px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-blue dark:text-white sm:text-xs ${darkTone}`}
                >
                  {label}
                </span>
              ))}
            </div>
          </StaggerItem>

          <StaggerItem>
            <h1 className="mt-6 max-w-2xl font-heading text-4xl font-bold leading-[1.08] tracking-tight text-brand-950 dark:text-white sm:text-5xl lg:text-6xl">
              Transformamos desafios reais em{" "}
              <span className="text-brand-blue dark:text-brand-magenta">
                soluções digitais
              </span>{" "}
              que geram resultado.
            </h1>
          </StaggerItem>

          <StaggerItem>
            <p className="mt-6 max-w-xl text-lg leading-8 text-text-muted dark:text-white">
              Somos a D3TEC — uma equipe que une engenharia, design e visão
              acadêmica para desenvolver sistemas, sites e automações sob medida
              que fazem o seu negócio crescer com confiança.
            </p>
          </StaggerItem>

          <StaggerItem>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 rounded-md bg-brand-blue px-5 py-3 text-[15px] font-semibold text-white shadow-lg shadow-brand-blue/20 transition hover:-translate-y-0.5 hover:bg-brand-blue-deep home-spectrum-surface dark:shadow-brand-magenta/25 dark:hover:brightness-110"
              >
                Falar com a equipe
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/cases"
                className="inline-flex items-center gap-2 rounded-md border border-brand-blue-200 px-5 py-3 text-[15px] font-semibold text-brand-blue transition hover:bg-brand-blue-50 dark:border-brand-electric/60 dark:text-white dark:hover:bg-brand-electric/10"
              >
                Ver projetos
              </Link>
            </div>
          </StaggerItem>
        </Stagger>

        <div className="relative z-30 mx-auto w-full max-w-[700px] lg:mx-0">
          <div
            aria-hidden
            className="absolute -inset-6 rounded-[2.5rem] bg-brand-blue/20 blur-3xl dark:bg-brand-magenta/20"
          />
          <div className="relative rotate-[-2deg] overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-2xl shadow-brand-navy/20 dark:border-white/10 dark:bg-white/5 dark:shadow-black/40">
            {mainHero ? (
              <GalleryImage
                photo={mainHero}
                sizes="(min-width: 1024px) 700px, 90vw"
                loading="eager"
                fetchPriority="high"
                className="aspect-[3/2] object-[50%_55%]"
              />
            ) : (
              <TeamPhoto
                name="grupo"
                alt="Equipe D3TEC no evento Porto 2026"
                sizes="(min-width: 1024px) 700px, 90vw"
                loading="eager"
                fetchPriority="high"
                className="aspect-[3/2] object-[50%_55%]"
              />
            )}
          </div>

          {(secondaryHero || !hasDynamicHero) && (
            <div className="absolute -bottom-8 -left-6 hidden w-[48%] rotate-[3deg] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl shadow-brand-navy/15 sm:block dark:border-white/10 dark:bg-white/5">
              {secondaryHero ? (
                <GalleryImage
                  photo={secondaryHero}
                  sizes="(min-width: 1024px) 320px, 45vw"
                  loading="eager"
                  className="aspect-[3/2] object-[50%_45%]"
                />
              ) : (
                <TeamPhoto
                  name="comemoracao"
                  alt="Equipe D3TEC comemorando no evento Porto 2026"
                  sizes="(min-width: 1024px) 320px, 45vw"
                  loading="eager"
                  className="aspect-[3/2] object-[50%_45%]"
                />
              )}
            </div>
          )}

          <span className="absolute -bottom-4 right-4 rounded-full border border-white/70 bg-white/95 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-950 shadow-lg dark:border-white/10 dark:bg-brand-navy/95 dark:text-white">
            {albumLabel}
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 w-full sm:h-24"
      >
        <path
          d="M0 72C180 40 360 28 540 40C720 52 900 96 1080 96C1200 96 1320 80 1440 56V120H0V72Z"
          fill="var(--wave-fill)"
        />
      </svg>
    </section>
  );
}
