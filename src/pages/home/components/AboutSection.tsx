import { SectionHeading } from "@/components/shared/SectionHeading";
import { TeamPhoto } from "@/components/shared/TeamPhoto";
import { CTAButton } from "@/components/shared/CTAButton";
import { Reveal } from "@/components/motion/Reveal";

export function AboutSection() {
  return (
    <section className="bg-brand-50 px-6 py-24 dark:bg-brand-navy">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border-4 border-white shadow-2xl shadow-brand-navy/10 dark:border-white/10 dark:shadow-black/25">
            <TeamPhoto
              name="grupo"
              alt="Equipe D3TEC no evento Porto 2026"
              sizes="(min-width: 1024px) 50vw, 90vw"
              className="aspect-[3/2] object-[50%_55%]"
            />
            <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-950 shadow-lg dark:border-white/10 dark:bg-brand-navy/95 dark:text-white">
              Porto · 2026
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div>
            <SectionHeading
              editorial
              align="left"
              eyebrow="Quem somos"
              accent="blue"
              spectrumDark
              title="Computação, design e visão acadêmica a serviço do seu negócio"
              className="mb-6"
            />

            <div className="space-y-4 text-[17px] leading-7 text-text-muted dark:text-white">
              <p>
                A D3TEC nasceu da universidade com um propósito: transformar
                conhecimento técnico em soluções digitais que geram resultado
                real. Hoje somos uma equipe multidisciplinar que une engenharia
                de software, design e automação.
              </p>
              <p>
                Desenvolvemos sistemas web, sites, dashboards e automações sob
                medida para pequenas e médias empresas — com a profundidade
                acadêmica e a praticidade do mercado.
              </p>
            </div>

            <div className="mt-8">
              <CTAButton to="/sobre-nos" accent="spectrum">Conhecer a D3TEC</CTAButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
