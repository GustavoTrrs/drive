import { ArrowDown } from "lucide-react";
import { CTAButton } from "@/components/shared/CTAButton";
import { EdgeRing } from "@/components/effects/EdgeRing";
import { KineticConstellation } from "@/components/effects/KineticConstellation";

export function CasesHero() {
  const scrollToCases = () => {
    document.getElementById("cases")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative isolate overflow-hidden border-b border-brand-blue-100/70 bg-white px-4 py-24 text-center dark:border-white/10 dark:bg-brand-navy md:py-32">
      <KineticConstellation
        pattern="triangulated"
        density={0.9}
        className="[mask-image:radial-gradient(ellipse_at_center,transparent_0%,transparent_42%,black_78%)]"
      />
      <EdgeRing
        side="right"
        offset="0"
        size="18rem"
        thickness="40px"
        float
        className="top-24 hidden lg:block dark:border-brand-electric dark:border-r-transparent"
      />
      <EdgeRing
        side="left"
        offset="0"
        size="14rem"
        thickness="32px"
        float
        className="bottom-16 hidden lg:block dark:border-brand-magenta dark:border-l-transparent"
      />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center">
        <h1 className="mb-6 max-w-4xl font-heading text-4xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-5xl md:text-6xl">
          Conheça nossos{" "}
          <span className="text-brand-blue dark:text-brand-electric">
            cases
          </span>{" "}
          <span className="text-brand-blue dark:text-brand-magenta">
            de sucesso
          </span>{" "}
          e inspire-se para melhorar seu ambiente profissional.
        </h1>

        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-text-muted dark:text-white md:text-xl">
          Mais do que uma simples empresa, somos o parceiro de negócios de
          empresas que buscam inovação e performance para estarem um passo à
          frente em seu mercado.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <CTAButton to="/contato" accent="blue" spectrumDark size="lg">
            Fale com a gente
          </CTAButton>
          <button
            type="button"
            onClick={scrollToCases}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-brand-blue-200 bg-transparent px-6 text-base font-semibold text-brand-blue transition-all duration-200 hover:border-brand-blue/40 hover:bg-brand-blue-50 dark:border-brand-electric/60 dark:text-white dark:hover:bg-brand-electric/10"
          >
            Ver cases
            <ArrowDown className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
