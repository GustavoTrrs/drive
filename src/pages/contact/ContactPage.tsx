import { useState } from "react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  ContactForm,
  type ContactMode,
} from "@/pages/contact/components/ContactForm";
import { InstagramIcon } from "@/components/shared/InstagramIcon";
import { IconTile } from "@/components/shared/IconTile";
import { EdgeRing } from "@/components/effects/EdgeRing";
import { Clock, ListChecks, Mail, MapPin, MessageSquare, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { Seo } from "@/components/seo/Seo";
import { breadcrumbJsonLd, pageTitle } from "@/lib/seo";

const benefits = [
  {
    icon: Mail,
    title: "Resposta em até 24 horas úteis",
  },
  {
    icon: Clock,
    title: "Orçamento sem compromisso",
  },
  {
    icon: Shield,
    title: "Seus dados estão seguros conosco",
  },
];

export default function ContactPage() {
  const [contactMode, setContactMode] = useState<ContactMode>("quick");

  return (
    <div className="relative overflow-hidden bg-white dark:bg-brand-navy">
      <Seo
        title={pageTitle("Contato")}
        description="Fale com a D3TEC para tirar dúvidas ou solicitar um orçamento sem compromisso."
        jsonLd={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Contato", path: "/contato" },
        ])}
      />
      <EdgeRing
        side="right"
        size="24rem"
        thickness="28px"
        offset="-8rem"
        opacity={0.12}
        className="top-16 hidden lg:block"
      />

      <section className="container relative z-10 mx-auto px-4 py-16 sm:px-6 md:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="flex flex-col justify-center">
            <SectionHeading
              editorial
              editorialBackdrop="hex"
              eyebrow="Fale conosco"
              accent="blue"
              size="lg"
              as="h1"
              title="Vamos conversar?"
              subtitle="A D3TEC está pronta para ajudar sua empresa a alcançar o próximo nível com soluções tecnológicas sob medida."
              className="mb-8"
            />

            <div className="space-y-3">
              {benefits.map(({ icon: Icon, title }) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-md border border-brand-blue-100 bg-white/80 p-3 shadow-card dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <IconTile size="md" tone="blue">
                    <Icon className="size-4" />
                  </IconTile>
                  <span className="text-sm font-medium text-brand-950 dark:text-white">
                    {title}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-md border border-brand-blue-100 bg-brand-blue-50/50 p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700 dark:text-brand-200">
                Canais de contato
              </p>

              <div className="mt-4 space-y-2">
                <a
                  href="mailto:d3tec.ej@uern.br"
                  className="flex items-center gap-3 rounded-md px-1 py-2 text-sm font-medium text-brand-950 transition-colors hover:text-brand-blue dark:text-white dark:hover:text-brand-200"
                >
                  <IconTile size="sm" tone="blue">
                    <Mail className="size-4" />
                  </IconTile>
                  d3tec.ej@uern.br
                </a>

                <a
                  href="https://www.instagram.com/d3tec.ej/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-md px-1 py-2 text-sm font-medium text-brand-950 transition-colors hover:text-brand-blue dark:text-white dark:hover:text-brand-200"
                >
                  <IconTile size="sm" tone="magenta">
                    <InstagramIcon className="size-4" />
                  </IconTile>
                  @d3tec.ej
                </a>

                <div className="flex items-center gap-3 px-1 py-2 text-sm font-medium text-brand-950 dark:text-white">
                  <IconTile size="sm" tone="blue">
                    <MapPin className="size-4" />
                  </IconTile>
                  Rio Grande do Norte, Brasil
                </div>
              </div>

              <span className="mt-4 inline-flex items-center gap-2 rounded-md border border-brand-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-blue dark:border-brand-blue/30 dark:bg-white/10 dark:text-brand-200">
                <span className="size-1.5 rounded-full bg-brand-blue dark:bg-brand-300" />
                Disponível para novos projetos
              </span>
            </div>
          </div>

          <div>
            <div className="rounded-md border border-brand-blue-100 bg-white p-6 shadow-card dark:border-white/10 dark:bg-white/[0.04] sm:p-8">
              <div className="mb-6 border-b border-brand-blue-100 pb-5 dark:border-white/10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue dark:text-brand-300">
                  Formulário
                </p>
                <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-brand-950 dark:text-white">
                  Envie sua mensagem
                </h2>
                <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
                  Escolha o modo rápido ou detalhe sua necessidade. Respondemos em até 24h úteis.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-1 rounded-md border border-brand-blue-100 bg-brand-blue-50/70 p-1 dark:border-white/10 dark:bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setContactMode("quick")}
                    aria-pressed={contactMode === "quick"}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors",
                      contactMode === "quick"
                        ? "bg-white text-brand-blue shadow-sm dark:bg-brand-700 dark:text-white"
                        : "text-brand-700 hover:text-brand-blue dark:text-brand-200 dark:hover:text-white"
                    )}
                  >
                    <MessageSquare className="size-3.5" />
                    Mensagem rápida
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactMode("full")}
                    aria-pressed={contactMode === "full"}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors",
                      contactMode === "full"
                        ? "bg-white text-brand-blue shadow-sm dark:bg-brand-700 dark:text-white"
                        : "text-brand-700 hover:text-brand-blue dark:text-brand-200 dark:hover:text-white"
                    )}
                  >
                    <ListChecks className="size-3.5" />
                    Formulário completo
                  </button>
                </div>
              </div>
              <ContactForm mode={contactMode} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
