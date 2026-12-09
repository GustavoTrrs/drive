import { HeroAbout } from "@/pages/about/components/HeroAbout";
import { HistorySection } from "@/pages/about/components/HistorySection";
import { GallerySection } from "@/pages/gallery/GallerySection";
import { MissionVisionValues } from "@/pages/about/components/MissionVisionValues";
import { DifferentiatorsGrid } from "@/pages/about/components/DifferentiatorsGrid";
import { TeamMembers } from "@/pages/about/components/TeamMembers";
import { CTASection } from "@/pages/home/components/CTASection";
import { Seo } from "@/components/seo/Seo";
import { breadcrumbJsonLd, pageTitle } from "@/lib/seo";

export default function AboutPage() {
  return (
    <div className="bg-white dark:bg-brand-navy">
      <Seo
        title={pageTitle("Sobre nós")}
        description="Conheça a história, a missão, os valores e a equipe da D3TEC, empresa júnior de Ciência da Computação da UERN."
        jsonLd={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Sobre nós", path: "/sobre-nos" },
        ])}
      />
      <HeroAbout />
      <HistorySection />
      <GallerySection page="ABOUT" title="Momentos da D3TEC" />
      <MissionVisionValues />
      <DifferentiatorsGrid />
      <TeamMembers />
      <CTASection />
    </div>
  );
}
