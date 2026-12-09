import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceCard } from "@/pages/services/components/ServiceCard";
import { getServices, type ServiceBackend } from "@/services/services.service";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

export function ServicesSection() {
  const [services, setServices] = useState<ServiceBackend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getServices()
      .then((data) => setServices(data.slice(0, 4)))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && services.length === 0) return null;

  return (
    <section className="bg-white px-6 py-24 dark:bg-brand-navy">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              editorial
              align="left"
              eyebrow="Nossas soluções"
              accent="blue"
              spectrumDark
              title="Do planejamento à entrega, com foco no seu resultado."
              subtitle="Uma amostra do que fazemos. Conheça o portfólio completo na página de serviços."
              className="mb-0"
            />

            <Link
              to="/servicos"
              className="mb-1 inline-flex items-center gap-2 text-[15px] font-semibold text-brand-700 transition hover:text-brand-800 dark:text-white/90 dark:hover:text-brand-magenta"
            >
              Ver todos os serviços
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>

        {loading ? (
          <p className="mt-12 text-base text-text-muted dark:text-white">Carregando...</p>
        ) : (
          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, index) => (
              <StaggerItem key={service.id} className="h-full">
                <ServiceCard service={service} index={index} accentMode="home" />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
