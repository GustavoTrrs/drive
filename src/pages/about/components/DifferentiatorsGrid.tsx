import { SectionHeading } from "@/components/shared/SectionHeading";
import { BaseCard } from "@/components/shared/BaseCard";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { GraduationCap, Wallet, Lightbulb, PenTool } from "lucide-react";

const differentiators = [
  {
    icon: GraduationCap,
    title: "Proximidade acadêmica",
    description:
      "Acesso direto a pesquisadores e tecnologias de ponta dentro do ambiente universitário.",
  },
  {
    icon: Wallet,
    title: "Custo-benefício",
    description:
      "Preços competitivos com entregas de alto padrão para o desenvolvimento de soluções.",
  },
  {
    icon: Lightbulb,
    title: "Foco em inovação",
    description:
      "Buscamos constantemente novas formas de resolver problemas de forma criativa.",
  },
  {
    icon: PenTool,
    title: "Formação prática",
    description:
      "Nossos projetos preparam diretamente os alunos para os desafios do mercado.",
  },
];

export function DifferentiatorsGrid() {
  return (
    <section
      id="diferenciais"
      className="scroll-mt-20 bg-white px-6 py-20 dark:bg-brand-navy md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            editorial
            editorialBackdrop="hex"
            align="center"
            accent="blue"
            spectrumDark
            eyebrow="Nossos diferenciais"
            title="Por que escolher a D3TEC?"
            subtitle="Nossos diferenciais competitivos que garantem resultados de excelência."
          />
        </Reveal>

        <Stagger className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {differentiators.map((item, index) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title} className="h-full">
                <BaseCard
                  icon={<Icon className="size-6" />}
                  title={item.title}
                  description={item.description}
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
