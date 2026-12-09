import { CTAButton } from "@/components/shared/CTAButton";
import { ConstellationGrid } from "@/components/effects/ConstellationGrid";
import { ServicesHeroDecor } from "./ServicesHeroDecor";

export function HeroServices() {
  const scrollToServices = () => {
    document
      .getElementById("servicos")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative isolate overflow-hidden border-b border-brand-blue-100/70 bg-white px-4 py-28 text-center dark:border-white/10 dark:bg-brand-navy md:py-36">
      <ConstellationGrid density={0.8} />
      <ServicesHeroDecor />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center">
        <h1 className="mb-6 max-w-4xl font-heading text-4xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-5xl md:text-6xl lg:text-7xl">
          Tecnologia sob medida para o{" "}
          <span className="text-brand-blue dark:text-brand-magenta">
            seu negócio crescer com confiança.
          </span>
        </h1>

        <p className="mb-10 max-w-3xl text-lg leading-relaxed text-text-muted dark:text-white md:text-xl">
          Do primeiro protótipo ao sistema em produção: combinamos engenharia,
          design e visão acadêmica para transformar desafios reais em soluções
          digitais que geram resultado.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <CTAButton
            to="/contato"
            variant="primary"
            accent="blue"
            spectrumDark
            size="lg"
          >
            Fale com a gente
          </CTAButton>
          <button
            type="button"
            onClick={scrollToServices}
            className="inline-flex h-11 items-center justify-center rounded-md border border-brand-blue-200 bg-transparent px-6 py-2 text-base font-semibold text-brand-blue transition-all duration-200 hover:border-brand-blue/40 hover:bg-brand-blue-50 dark:border-brand-electric/60 dark:text-white dark:hover:bg-brand-electric/10"
          >
            Ver serviços
          </button>
        </div>
      </div>
    </section>
  );
}
