import { HeroHome } from "./components/HeroHome";
import { IndicadoresSection } from "./components/IndicadoresSection";
import { PartnersSection } from "./components/PartnersSection";
import { ServicesSection } from "./components/ServicesSection";
import { PortfolioSection } from "./components/PortfolioSection";
import { AboutSection } from "./components/AboutSection";
import { TeamSection } from "./components/TeamSection";
import { CTASection } from "./components/CTASection";
import { GallerySection } from "@/pages/gallery/GallerySection";
import { Seo } from "@/components/seo/Seo";
import {
  DEFAULT_DESCRIPTION,
  organizationJsonLd,
  pageTitle,
  websiteJsonLd,
} from "@/lib/seo";

export default function HomePage() {
  return (
    <div className="relative bg-white dark:bg-brand-navy">
      <Seo
        title={pageTitle()}
        description={DEFAULT_DESCRIPTION}
        jsonLd={[organizationJsonLd, websiteJsonLd]}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 bg-[url('/graphics/noise.svg')] opacity-[0.03] mix-blend-multiply dark:opacity-[0.05] dark:mix-blend-screen"
      />

      <div className="relative z-10">
        <HeroHome />
        <IndicadoresSection />
        <PartnersSection />
        <ServicesSection />
        <PortfolioSection />
        <AboutSection />
        <TeamSection />
        <GallerySection page="HOME" />
        <CTASection />
      </div>
    </div>
  );
}
