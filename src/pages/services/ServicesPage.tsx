import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceCard } from "@/pages/services/components/ServiceCard";
import { HeroServices } from "@/pages/services/components/HeroServices";
import { CTASection } from "@/pages/home/components/CTASection";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { getServices } from "@/services/services.service";
import type { ServiceBackend } from "@/services/services.service";
import { useState, useEffect } from "react";
import { Seo } from "@/components/seo/Seo";
import { breadcrumbJsonLd, pageTitle } from "@/lib/seo";

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceBackend[]>([]);

  useEffect(() => {
    getServices().then(setServices).catch(() => {});
  }, []);

  return (
    <div className="bg-white dark:bg-brand-navy">
      <Seo
        title={pageTitle("Serviços")}
        description="Sites, sistemas, automações e aplicações sob medida para o seu negócio, do planejamento à entrega."
        jsonLd={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
        ])}
      />
      <HeroServices />

      <section id="servicos" className="container mx-auto scroll-mt-20 px-4 py-20 md:py-28">
        <SectionHeading
          editorial
          editorialBackdrop="hex"
          align="center"
          accent="blue"
          spectrumDark
          size="lg"
          eyebrow="O que fazemos"
          title="Nossos serviços"
          subtitle="Soluções sob medida para cada desafio."
        />

        <Stagger className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <StaggerItem key={service.id} className="h-full">
              <ServiceCard service={service} index={index} size="lg" accentMode="home" />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <CTASection size="lg" withParticles />
    </div>
  );
}
