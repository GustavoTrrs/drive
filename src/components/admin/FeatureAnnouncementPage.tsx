import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type AnnouncedFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
  bullets: string[];
};

export type AvailableShortcut = {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  to: string;
  cta: string;
};

type FeatureAnnouncementPageProps = {
  title: string;
  subtitle: string;
  features: AnnouncedFeature[];
  available: AvailableShortcut[];
  note?: string;
};

export function FeatureAnnouncementPage({
  title,
  subtitle,
  features,
  available,
  note,
}: FeatureAnnouncementPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
          <Sparkles className="size-3.5" />
          Em breve
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
          {subtitle}
        </p>
      </div>

      <section
        aria-label="O que vem por aí"
        className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
      >
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.title}
              className={cn(
                "flex flex-col rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card transition-colors",
                "hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/40"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                  <Icon className="size-5" />
                </span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                  Planejado
                </span>
              </div>

              <h2 className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
                {feature.title}
              </h2>
              <p className="mt-1 text-sm leading-6 text-brand-950/70 dark:text-white/70">
                {feature.description}
              </p>

              <ul className="mt-3 space-y-1.5">
                {feature.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2 text-sm text-brand-950/75 dark:text-white/75"
                  >
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-blue dark:text-brand-300" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}

        {available.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="flex flex-col justify-between rounded-admin border border-brand-blue-100 bg-brand-blue-50/60 p-5 shadow-card dark:border-admin-border dark:bg-admin-surface-soft/60"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-admin bg-white text-brand-blue shadow-sm dark:bg-admin-surface dark:text-brand-300">
                    <Icon className="size-5" />
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
                    Já disponível
                  </span>
                </div>

                <h2 className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm leading-6 text-brand-950/70 dark:text-white/70">
                  {item.description}
                </p>
              </div>

              <Link
                to={item.to}
                className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                {item.cta}
                <ArrowRight className="size-4" />
              </Link>
            </article>
          );
        })}
      </section>

      {note && (
        <p className="mt-8 rounded-admin border border-dashed border-brand-blue-200 px-4 py-3 text-sm text-brand-950/65 dark:border-admin-border dark:text-white/65">
          {note}
        </p>
      )}
    </div>
  );
}
