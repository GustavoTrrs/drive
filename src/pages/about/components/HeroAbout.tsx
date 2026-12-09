import { ArrowDown } from "lucide-react";
import { CTAButton } from "@/components/shared/CTAButton";
import { GalleryImage } from "@/components/shared/GalleryImage";
import { TeamPhoto } from "@/components/shared/TeamPhoto";
import { KineticConstellation } from "@/components/effects/KineticConstellation";
import { Reveal } from "@/components/motion/Reveal";
import { useTheme } from "@/contexts/ThemeContext";
import { useGalleryPage } from "@/hooks/useGallery";

export function HeroAbout() {
  const { isDark } = useTheme();
  const { data } = useGalleryPage("ABOUT");
  const heroPhotos = data?.hero ?? [];
  const hasDynamicHero = heroPhotos.length > 0;
  const mainHero = heroPhotos[0] ?? null;
  const secondaryHero = heroPhotos[1] ?? null;
  const albumLabel = mainHero?.albumTitulo ?? "Porto · 2026";
  const meshColor = isDark
    ? "rgba(172, 7, 230, 0.72)"
    : "rgba(0, 71, 255, 0.74)";
  const meshLine = isDark
    ? "rgba(106, 44, 235, 0.32)"
    : "rgba(0, 71, 255, 0.28)";

  const scrollToDiferenciais = () => {
    document
      .getElementById("diferenciais")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative isolate overflow-hidden border-b border-brand-blue-100/70 bg-white px-6 pb-20 pt-24 dark:border-white/10 dark:bg-brand-navy sm:pb-28 sm:pt-28">
      <KineticConstellation
        density={1.1}
        color={meshColor}
        lineColor={meshLine}
        pattern="hex"
        showReadouts
        className="[mask-image:linear-gradient(to_right,transparent_0%,black_38%,black_100%)]"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <Reveal>
          <div>
            <span className="mb-6 inline-block rounded-full border border-brand-blue-200 bg-brand-blue-50 px-4 py-1.5 text-sm font-bold uppercase tracking-widest text-brand-blue dark:border-brand-magenta/40 dark:bg-brand-magenta/10 dark:text-brand-300">
              Sobre nós
            </span>

            <h1 className="max-w-2xl font-heading text-4xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-5xl lg:text-6xl">
              Transformando{" "}
              <span className="text-brand-blue dark:text-brand-electric">
                conhecimento
              </span>{" "}
              <span className="text-brand-blue dark:text-brand-magenta">
                acadêmico
              </span>{" "}
              em soluções tecnológicas reais.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-text-muted dark:text-white">
              Uma equipe multidisciplinar que une engenharia, design e visão
              acadêmica para transformar desafios reais em soluções digitais
              que geram resultado.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <CTAButton to="/contato" accent="blue" spectrumDark size="lg">
                Fale com a gente
              </CTAButton>
              <button
                type="button"
                onClick={scrollToDiferenciais}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-brand-blue-200 bg-transparent px-6 text-base font-semibold text-brand-blue transition-all duration-200 hover:border-brand-blue/40 hover:bg-brand-blue-50 dark:border-brand-electric/60 dark:text-white dark:hover:bg-brand-electric/10"
              >
                Nossos diferenciais
                <ArrowDown className="size-4" />
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-5 rounded-[2rem] bg-brand-blue/10 blur-2xl dark:bg-brand-violet/20"
            />
            <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-white shadow-2xl shadow-brand-navy/15 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-black/30">
              {mainHero ? (
                <GalleryImage
                  photo={mainHero}
                  sizes="(min-width: 1024px) 52vw, 90vw"
                  loading="eager"
                  fetchPriority="high"
                  className="aspect-[3/2] object-[50%_55%]"
                />
              ) : (
                <TeamPhoto
                  name="grupo"
                  alt="Equipe D3TEC no evento Porto 2026"
                  sizes="(min-width: 1024px) 52vw, 90vw"
                  loading="eager"
                  fetchPriority="high"
                  className="aspect-[3/2] object-[50%_55%]"
                />
              )}
            </div>

            {(secondaryHero || !hasDynamicHero) && (
              <div className="absolute -bottom-8 -right-6 hidden w-[46%] rotate-[2deg] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl shadow-brand-navy/15 sm:block dark:border-white/10 dark:bg-white/[0.04]">
                {secondaryHero ? (
                  <GalleryImage
                    photo={secondaryHero}
                    sizes="(min-width: 1024px) 24vw, 42vw"
                    className="aspect-[3/2] object-[50%_45%]"
                  />
                ) : (
                  <TeamPhoto
                    name="comemoracao"
                    alt="Equipe D3TEC comemorando no evento Porto 2026"
                    sizes="(min-width: 1024px) 24vw, 42vw"
                    className="aspect-[3/2] object-[50%_45%]"
                  />
                )}
              </div>
            )}

            <div className="absolute -bottom-5 left-6 rounded-xl border border-brand-blue-100 bg-white/95 px-4 py-3 shadow-card backdrop-blur dark:border-brand-violet/40 dark:bg-brand-navy/95">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-blue dark:text-brand-300">
                Empresa Júnior
              </p>
              <p className="mt-0.5 text-sm font-medium text-brand-950 dark:text-white">
                Computação · UERN
              </p>
            </div>

            <span className="absolute left-4 top-4 max-w-[calc(100%-2rem)] truncate rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-950 shadow-lg dark:border-white/10 dark:bg-brand-navy/95 dark:text-white">
              {albumLabel}
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
