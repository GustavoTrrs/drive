import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { usePublishedCases, useCasePageIndex } from "@/hooks/useCases";
import { CasesHero } from "@/pages/cases/components/CasesHero";
import { CasesCTA } from "@/pages/cases/components/CasesCTA";
import { CaseCard } from "@/pages/cases/components/CaseCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { cn } from "@/lib/utils";
import { Seo } from "@/components/seo/Seo";
import { breadcrumbJsonLd, pageTitle } from "@/lib/seo";

const PAGE_SIZE = 6;

export default function CasesPage() {
  const [searchParams] = useSearchParams();
  const rawTarget = Number(searchParams.get("caso"));
  const targetId = Number.isInteger(rawTarget) && rawTarget > 0 ? rawTarget : null;

  const [page, setPage] = useState(0);
  const { data, isLoading } = usePublishedCases(page, PAGE_SIZE);
  const { data: targetPage } = useCasePageIndex(targetId, PAGE_SIZE);
  const jumpedRef = useRef(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    if (jumpedRef.current || targetPage === undefined) return;
    jumpedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (targetPage > 0) setPage(targetPage);
  }, [targetPage]);

  const cases = data?.content ?? [];         
  const totalPages = data?.totalPages ?? 1;  

  const isEmpty = !isLoading && cases.length === 0;

  useEffect(() => {
    if (!targetId || scrolledRef.current || isLoading) return;
    if (targetPage === undefined || page !== Math.max(targetPage, 0)) return;
    const el = document.getElementById(`case-${targetId}`);
    if (!el) return;
    scrolledRef.current = true;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [targetId, targetPage, page, isLoading, cases]);

  return (
    <div className="bg-white dark:bg-brand-navy">
      <Seo
        title={pageTitle("Cases de sucesso")}
        description="Projetos e resultados entregues pela D3TEC para clientes de diferentes áreas."
        jsonLd={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Cases de sucesso", path: "/cases" },
        ])}
      />
      <CasesHero />

      <div
        id="cases"
        className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 md:py-28"
      >
        <Reveal>
          <SectionHeading
            editorial
            editorialBackdrop="hex"
            align="center"
            accent="blue"
            spectrumDark
            eyebrow="Portfólio"
            title="Todos os cases"
            subtitle="Uma seleção dos projetos que desenvolvemos junto aos nossos clientes."
          />
        </Reveal>

        {isLoading ? (
          <p className="py-16 text-center text-text-muted dark:text-white">
            Carregando cases...
          </p>
        ) : isEmpty ? (
          <div className="mt-12 rounded-2xl border border-brand-blue-100 bg-brand-blue-50/50 px-6 py-16 text-center dark:border-brand-violet/30 dark:bg-white/[0.03]">
            <p className="text-text-muted dark:text-white">
              Ainda não há cases publicados.
            </p>
          </div>
        ) : (
          <Stagger
            key={page}
            className="mt-12 flex flex-col gap-12"
          >
            {cases.map((item, index) => (
              <StaggerItem key={item.id}>
                <CaseCard
                  caseItem={item}
                  index={index}
                  highlighted={item.id === targetId}
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}

        {totalPages > 1 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setPage(index)}
                aria-label={`Página ${index + 1}`}
                aria-current={page === index ? "page" : undefined}
                className={cn(
                  "flex size-10 items-center justify-center rounded-md border text-sm font-semibold transition-colors",
                  page === index
                    ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
                    : "border-border-soft bg-white text-brand-950/70 hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/10"
                )}
              >
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      <CasesCTA />
    </div>
  );
}
