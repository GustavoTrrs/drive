import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import { ParticleField } from "@/components/effects/ParticleField";
import { CtaTrident } from "./CtaTrident";

type CTASectionProps = {
  size?: "default" | "lg";
  withParticles?: boolean;
  withTrident?: boolean;
};

export function CTASection({
  size = "default",
  withParticles = false,
  withTrident = true,
}: CTASectionProps) {
  const large = size === "lg";

  return (
    <section
      className={cn(
        "relative isolate overflow-hidden bg-white px-6 py-20 dark:bg-brand-navy",
        large && "py-24 md:py-28"
      )}
    >
      {withParticles && <ParticleField density={0.8} />}

      <div
        className={cn(
          "relative z-10 mx-auto max-w-7xl overflow-hidden rounded-3xl bg-brand-blue px-8 py-12 shadow-xl shadow-brand-blue/20 home-spectrum-surface dark:shadow-brand-magenta/25 sm:px-12 sm:py-16",
          large && "px-8 py-14 sm:px-14 sm:py-20"
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-24 z-0 size-80 rounded-full bg-white/10 blur-3xl"
        />

        {withTrident && <CtaTrident />}

        <Reveal className="relative z-10">
          <div className="max-w-2xl">
            <p
              className={cn(
                "font-semibold uppercase tracking-widest text-brand-blue-100 dark:text-white/90",
                large ? "text-base" : "text-[15px]"
              )}
            >
              Vamos conversar?
            </p>

            <h2
              className={cn(
                "mt-4 font-heading font-semibold tracking-tight text-white",
                large ? "text-4xl sm:text-6xl" : "text-3xl sm:text-5xl"
              )}
            >
              Tem um projeto em mente?
            </h2>

            <p
              className={cn(
                "mt-5 max-w-xl text-white",
                large
                  ? "text-lg leading-8 sm:text-xl"
                  : "text-[17px] leading-7"
              )}
            >
              Vamos transformar sua ideia em uma solução digital com tecnologia,
              planejamento e foco no resultado.
            </p>

            <Link
              to="/contato"
              className={cn(
                "mt-8 inline-flex items-center gap-2 rounded-md bg-white font-semibold text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-50 dark:text-brand-violet dark:hover:bg-white/90",
                large
                  ? "px-7 py-4 text-base"
                  : "px-6 py-3.5 text-[15px]"
              )}
            >
              Solicitar orçamento
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
