import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { CtaTrident } from "@/pages/home/components/CtaTrident";

export function CasesCTA() {
  return (
    <section className="bg-white px-6 py-20 dark:bg-brand-navy md:py-24">
      <Reveal>
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-3xl bg-brand-blue px-8 py-12 shadow-xl shadow-brand-blue/20 home-spectrum-surface dark:shadow-brand-magenta/25 sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-24 z-0 size-80 rounded-full bg-white/10 blur-3xl"
          />

          <CtaTrident />

          <div className="relative z-10 max-w-2xl">
            <p className="text-[15px] font-semibold uppercase tracking-widest text-brand-blue-100 dark:text-white/90">
              Vamos conversar?
            </p>

            <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              O próximo case de sucesso pode ser o seu.
            </h2>

            <p className="mt-5 max-w-xl text-[17px] leading-7 text-white">
              Vamos transformar seu desafio em uma solução que gera resultados
              reais para o seu negócio.
            </p>

            <Link
              to="/contato"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-white px-6 py-3.5 text-[15px] font-semibold text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-50 dark:text-brand-violet dark:hover:bg-white/90"
            >
              Solicite um orçamento
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
