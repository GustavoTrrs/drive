import type { FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  Loader2,
  Save,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export const adminInputClasses =
  "h-11 rounded-admin border-brand-blue-100 bg-white px-3 text-sm text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60";

export const adminSelectClasses =
  "h-11 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none transition-colors focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white";

export function AdminField({
  icon: Icon,
  label,
  htmlFor,
  children,
  className,
}: {
  icon: LucideIcon;
  label: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-center gap-2">
        <Icon className="size-4 text-brand-blue dark:text-brand-300" />
        <Label
          htmlFor={htmlFor}
          className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200"
        >
          {label}
        </Label>
      </div>
      {children}
    </div>
  );
}

type BreadcrumbItem = {
  label: string;
  to?: string;
};

type AdminFormPageProps = {
  title: string;
  description?: string;
  breadcrumb: BreadcrumbItem[];
  backTo: string;
  backLabel?: string;
  formId?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  submitLabel?: string;
  submitting?: boolean;
  loading?: boolean;
  notFound?: boolean;
  children?: ReactNode;
};

export function AdminFormPage({
  title,
  description,
  breadcrumb,
  backTo,
  backLabel = "Voltar",
  formId = "admin-form",
  onSubmit,
  onCancel,
  submitLabel = "Salvar",
  submitting = false,
  loading = false,
  notFound = false,
  children,
}: AdminFormPageProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      >
        <ArrowLeft className="size-4" />
        {backLabel}
      </Link>

      <nav
        aria-label="Breadcrumb"
        className="mt-5 flex flex-wrap items-center gap-1.5 text-sm text-brand-950/80 dark:text-white/90"
      >
        {breadcrumb.map((item, index) => {
          const isLast = index === breadcrumb.length - 1;
          return (
            <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="transition-colors hover:text-brand-blue dark:hover:text-brand-300"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={
                    isLast
                      ? "font-semibold text-brand-950 dark:text-white"
                      : undefined
                  }
                >
                  {item.label}
                </span>
              )}
              {!isLast && (
                <ChevronRight className="size-3.5 text-brand-700/60 dark:text-brand-200" />
              )}
            </span>
          );
        })}
      </nav>

      <div className="mt-4">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
            {description}
          </p>
        )}
      </div>

      <div className="mt-8">
        {loading ? (
          <div
            aria-busy="true"
            className="space-y-5 rounded-admin border border-brand-blue-100 bg-white p-6 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-8"
          >
            <div className="h-11 w-full animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="h-11 animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
              <div className="h-11 animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
            </div>
            <div className="h-44 w-full animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
            <p className="text-sm font-medium text-brand-950/80 dark:text-white/90">
              Carregando registro...
            </p>
          </div>
        ) : notFound ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <TriangleAlert className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-semibold text-brand-950 dark:text-white">
              Registro não encontrado
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-950/80 dark:text-white/90">
              O registro pode ter sido removido ou o endereço está incorreto.
            </p>
            <Link
              to={backTo}
              className="mt-6 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              <ArrowLeft className="size-4" />
              Voltar para a listagem
            </Link>
          </div>
        ) : (
          <form
            id={formId}
            onSubmit={onSubmit}
            className="rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface"
          >
            <div className="p-6 sm:p-8">{children}</div>

            <div className="flex flex-col-reverse gap-3 border-t border-brand-blue-100 px-6 py-5 dark:border-admin-border sm:flex-row sm:items-center sm:justify-end sm:px-8">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="h-11 rounded-admin border-brand-blue-200 px-5 font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:text-white dark:hover:bg-brand-electric/20"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="h-11 gap-2 rounded-admin bg-brand-blue px-6 font-semibold text-white shadow-lg shadow-brand-blue/20 hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {submitting ? "Salvando..." : submitLabel}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
