import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Briefcase, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

type SiteOverviewProps = {
  services: number;
  partners: number;
  indicators: number;
  loading: boolean;
};

export function SiteOverview({
  services,
  partners,
  indicators,
  loading,
}: SiteOverviewProps) {
  const items = [
    {
      label: "Serviços",
      value: services,
      to: "/admin/services",
      icon: Briefcase,
      accent: "blue" as const,
    },
    {
      label: "Parceiros",
      value: partners,
      to: "/admin/partners",
      icon: Building2,
      accent: "purple" as const,
    },
    {
      label: "Indicadores",
      value: indicators,
      to: "/admin/indicadores",
      icon: BarChart3,
      accent: "blue" as const,
    },
  ];

  return (
    <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
        Estrutura do site
      </h2>
      <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
        Conteúdo institucional publicado.
      </p>

      <div className="mt-4 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className="group flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-3 py-3 transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface-soft dark:hover:bg-admin-surface-hover"
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-admin",
                  item.accent === "blue"
                    ? "bg-white text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300"
                    : "bg-white text-brand-700 dark:bg-brand-electric/15 dark:text-brand-300"
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium text-brand-950 dark:text-white">
                {item.label}
              </span>
              <span className="font-heading text-lg font-bold text-brand-950 dark:text-white">
                {loading ? "—" : item.value}
              </span>
              <ArrowRight className="size-4 shrink-0 text-brand-blue transition-transform group-hover:translate-x-0.5 dark:text-brand-300" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
