import { BaseCard } from "@/components/shared/BaseCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Target, Eye, Heart } from "lucide-react";

const pillars = [
  {
    icon: Target,
    title: "Missão",
    description:
      "Entregar soluções tecnológicas de alta qualidade que impulsionem os negócios dos nossos clientes, enquanto formamos profissionais de excelência.",
  },
  {
    icon: Eye,
    title: "Visão",
    description:
      "Ser referência em desenvolvimento de software no mercado regional, reconhecida pela inovação e pelo impacto positivo dos nossos projetos.",
  },
  {
    icon: Heart,
    title: "Valores",
    description:
      "Trabalho em equipe, ética, inovação constante, foco no resultado e compromisso com o aprendizado contínuo.",
  },
];

export function MissionVisionValues() {
  return (
    <section className="border-y border-brand-blue-100/70 bg-brand-blue-50/60 px-6 py-20 dark:border-white/10 dark:bg-brand-navy md:py-28">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            editorial
            editorialBackdrop="hex"
            align="center"
            accent="blue"
            spectrumDark
            eyebrow="Nossos pilares"
            title="O que nos move"
            subtitle="Os pilares que guiam nossas ações e decisões"
          />
        </Reveal>

        <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.title} className="h-full">
                <BaseCard
                  icon={<Icon className="size-6" />}
                  title={pillar.title}
                  description={pillar.description}
                  accent={index % 2 === 0 ? "blue" : "purple"}
                  className="h-full"
                />
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
