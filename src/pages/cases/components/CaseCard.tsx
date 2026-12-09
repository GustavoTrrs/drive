import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fileUrl } from "@/services/api";
import type { CaseBackend } from "@/services/cases.service";
import { IconTile } from "@/components/shared/IconTile";
import { cn } from "@/lib/utils";

export function CaseCard({
  caseItem,
  index,
  highlighted = false,
}: {
  caseItem: CaseBackend;
  index: number;
  highlighted?: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const isReversed = index % 2 === 1;
  const hasImage = Boolean(caseItem.imagemCapa) && !imageFailed;
  const tagClass = isReversed
    ? "rounded-full border border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-electric/30 dark:bg-brand-electric/10 dark:text-brand-200"
    : "rounded-full border border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200";

  return (
    <Link
      to={`/cases/${caseItem.slug || caseItem.id}`}
      id={`case-${caseItem.id}`}
      className="group block scroll-mt-24"
    >
      <article
        className={cn(
          "grid overflow-hidden rounded-2xl border border-brand-blue-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-magenta/50 md:grid-cols-2 md:items-stretch",
          highlighted &&
            "border-brand-blue ring-2 ring-brand-blue/40 shadow-card-hover dark:border-brand-magenta dark:ring-brand-magenta/40"
        )}
      >
        <div
          className={`overflow-hidden bg-brand-blue-50 dark:bg-brand-violet/15 ${
            isReversed ? "md:order-2" : ""
          }`}
        >
          <div className="flex aspect-video h-full w-full items-center justify-center">
            {hasImage ? (
              <img
                src={fileUrl(caseItem.imagemCapa)}
                alt={caseItem.nomeProjeto}
                loading="lazy"
                decoding="async"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-brand-blue-50 via-white to-brand-50 p-6 text-center dark:from-brand-magenta/25 dark:via-brand-navy dark:to-brand-electric/15">
                <IconTile size="xl" tone={isReversed ? "magenta" : "blue"}>
                  <Sparkles className="size-6" />
                </IconTile>
                <span className="font-heading text-2xl font-bold tracking-tight text-brand-blue dark:text-brand-magenta">
                  D3TEC
                </span>
                <span className="max-w-xs text-sm font-medium text-brand-950 dark:text-white">
                  {caseItem.nomeProjeto}
                </span>
              </div>
            )}
          </div>
        </div>

        <div
          className={`flex flex-col justify-center gap-3 p-6 md:p-8 ${
            isReversed ? "md:order-1" : ""
          }`}
        >
          {caseItem.cliente && (
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue dark:text-brand-300">
              {caseItem.cliente}
            </p>
          )}

          <h3 className="font-heading text-2xl font-semibold leading-snug tracking-tight text-brand-950 transition-colors group-hover:text-brand-blue dark:text-white dark:group-hover:text-brand-magenta md:text-3xl">
            {caseItem.nomeProjeto}
          </h3>

          <div
            className="prose prose-sm line-clamp-3 max-w-none text-base leading-7 text-text-muted dark:prose-invert dark:text-white"
            dangerouslySetInnerHTML={{ __html: caseItem.descricao }}
          />

          {caseItem.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {caseItem.tags.map((tag) => (
                <Badge key={tag.id} className={tagClass}>
                  {tag.nome}
                </Badge>
              ))}
            </div>
          )}

          <span className="mt-1 inline-flex w-fit items-center gap-1 text-sm font-semibold text-brand-blue dark:text-brand-300">
            Ver case completo
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </article>
    </Link>
  );
}