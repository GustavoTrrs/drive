import { SectionHeading } from "@/components/shared/SectionHeading";
import { TeamPhoto } from "@/components/shared/TeamPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

export function HistorySection() {
  return (
    <section className="bg-white px-6 py-20 dark:bg-brand-navy md:py-28">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            editorial
            editorialBackdrop="hex"
            align="center"
            accent="blue"
            spectrumDark
            eyebrow="Nossa trajetória"
            title="Nossa história e raízes acadêmicas"
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mx-auto max-w-3xl space-y-4 text-center text-[17px] leading-8 text-text-muted dark:text-white">
            <p>
              Fundada por estudantes apaixonados por tecnologia, a D3TEC nasceu
              com o propósito de conectar o ambiente acadêmico ao mercado de
              trabalho. Ao longo dos anos, evoluímos e nos consolidamos como uma
              ponte entre o ensino de excelência da nossa universidade e as
              necessidades reais das empresas.
            </p>
            <p>
              Nossa trajetória é marcada por projetos desafiadores e pelo
              compromisso com a qualidade. Cada membro que passa pela nossa
              empresa leva consigo não apenas experiência prática, mas a vivência
              de criar soluções que impactam positivamente a sociedade.
            </p>
          </div>
        </Reveal>

        <Stagger className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StaggerItem>
            <div className="group overflow-hidden rounded-3xl border border-brand-blue-100 bg-white shadow-card dark:border-brand-violet/30 dark:bg-white/[0.04]">
              <img
                src="/imgs/historia/historia-01-1200.webp"
                srcSet="/imgs/historia/historia-01-600.webp 600w, /imgs/historia/historia-01-1200.webp 1200w"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                width={1200}
                height={900}
                alt="Equipe D3TEC em registro histórico"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="group overflow-hidden rounded-3xl border border-brand-blue-100 bg-white shadow-card dark:border-brand-violet/30 dark:bg-white/[0.04]">
              <img
                src="/imgs/historia/historia-02-1200.webp"
                srcSet="/imgs/historia/historia-02-600.webp 600w, /imgs/historia/historia-02-1200.webp 1200w"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                width={1200}
                height={900}
                alt="Equipe D3TEC em evento histórico"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="group overflow-hidden rounded-3xl border border-brand-blue-100 bg-white shadow-card dark:border-brand-violet/30 dark:bg-white/[0.04]">
              <TeamPhoto
                name="evento"
                alt="Equipe D3TEC no evento Porto 2026"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] object-[50%_50%] transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}
