import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Copy,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type ErrorTone = "danger" | "warning" | "info" | "success" | "neutral";

type ErrorAction = {
  label: string;
  to?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  icon?: LucideIcon;
};

type ErrorStatePageProps = {
  icon: LucideIcon;
  tone?: ErrorTone;
  eyebrow?: string;
  title: string;
  description: string;
  code: string;
  referenceId?: string;
  actions?: ErrorAction[];
  footnote?: string;
  standalone?: boolean;
  footerText?: string;
  children?: ReactNode;
};

const toneStyles: Record<
  ErrorTone,
  { icon: string; eyebrow: string; code: string; bar: string }
> = {
  danger: {
    icon: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
    eyebrow: "text-rose-600 dark:text-rose-300",
    code: "border-rose-200 bg-rose-50/70 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200",
    bar: "bg-rose-500",
  },
  warning: {
    icon: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
    eyebrow: "text-amber-600 dark:text-amber-300",
    code: "border-amber-200 bg-amber-50/70 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
    bar: "bg-amber-500",
  },
  info: {
    icon: "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/10 dark:text-brand-300",
    eyebrow: "text-brand-blue dark:text-brand-300",
    code: "border-brand-blue-100 bg-brand-blue-50/70 text-brand-blue-deep dark:border-brand-electric/30 dark:bg-brand-electric/10 dark:text-brand-200",
    bar: "bg-brand-blue",
  },
  success: {
    icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
    eyebrow: "text-emerald-600 dark:text-emerald-300",
    code: "border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
    bar: "bg-emerald-500",
  },
  neutral: {
    icon: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/80",
    eyebrow: "text-slate-600 dark:text-white/70",
    code: "border-slate-200 bg-slate-50 text-slate-700 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white/80",
    bar: "bg-slate-400",
  },
};

export function ErrorStatePage({
  icon: Icon,
  tone = "danger",
  eyebrow,
  title,
  description,
  code,
  referenceId,
  actions = [],
  footnote,
  standalone = false,
  footerText = "D3TEC · Painel administrativo",
  children,
}: ErrorStatePageProps) {
  const [copied, setCopied] = useState(false);
  const styles = toneStyles[tone];

  async function copyCode() {
    const content = referenceId
      ? `Código: ${code}\nReferência: ${referenceId}`
      : `Código: ${code}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Código copiado.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar o código.");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-blue-50 via-white to-brand-blue-50 px-4 py-12 dark:bg-brand-navy dark:bg-none">
      <div className="pointer-events-none absolute -top-32 -right-24 size-96 rotate-12 rounded-none border border-brand-blue-100/70 dark:border-white/5" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 size-96 -rotate-12 rounded-none border border-brand-blue-100/70 dark:border-white/5" />

      <main className="relative z-10 w-full max-w-lg">
        <div className="overflow-hidden rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface">
          <div className={cn("h-1 w-full", styles.bar)} />

          <div className="p-8 sm:p-10">
            <div className="flex flex-col items-center text-center">
              <span
                className={cn(
                  "flex size-16 items-center justify-center rounded-admin",
                  styles.icon
                )}
              >
                <Icon className="size-8" aria-hidden="true" />
              </span>

              {eyebrow && (
                <p
                  className={cn(
                    "mt-5 text-[11px] font-semibold uppercase tracking-[0.18em]",
                    styles.eyebrow
                  )}
                >
                  {eyebrow}
                </p>
              )}

              <h1 className="mt-2 font-heading text-2xl font-bold text-brand-950 sm:text-3xl dark:text-white">
                {title}
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-brand-950/75 dark:text-white/75">
                {description}
              </p>
            </div>

            <div
              className={cn(
                "mx-auto mt-6 flex w-fit items-center gap-3 rounded-admin border px-4 py-2.5",
                styles.code
              )}
            >
              <code className="font-mono text-xs font-semibold tracking-wide sm:text-sm">
                {code}
              </code>
              <button
                type="button"
                onClick={copyCode}
                aria-label="Copiar código"
                title="Copiar código"
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-admin opacity-70 transition-opacity hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
              >
                {copied ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>
            </div>

            {referenceId && (
              <p className="mt-3 text-center text-[11px] text-brand-950/50 dark:text-white/50">
                Referência para suporte:{" "}
                <span className="font-mono">{referenceId}</span>
              </p>
            )}

            {children}

            {actions.length > 0 && (
              <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
                {actions.map((action) => {
                  const ActionIcon = action.icon;
                  const className = cn(
                    "inline-flex h-11 items-center justify-center gap-2 rounded-admin px-5 text-sm font-semibold transition-colors",
                    action.variant === "secondary"
                      ? "border border-brand-blue-100 bg-white text-brand-blue hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-brand-300 dark:hover:bg-admin-surface-soft"
                      : "bg-brand-blue text-white hover:bg-brand-blue-deep"
                  );

                  if (action.to) {
                    if (standalone) {
                      return (
                        <a
                          key={action.label}
                          href={action.to}
                          className={className}
                        >
                          {ActionIcon && <ActionIcon className="size-4" />}
                          {action.label}
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={action.label}
                        to={action.to}
                        className={className}
                        onClick={action.onClick}
                      >
                        {ActionIcon && <ActionIcon className="size-4" />}
                        {action.label}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={action.onClick}
                      className={className}
                    >
                      {ActionIcon && <ActionIcon className="size-4" />}
                      {action.label}
                    </button>
                  );
                })}
              </div>
            )}

            {footnote && (
              <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-brand-950/50 dark:text-white/50">
                <LifeBuoy className="size-3.5 shrink-0" aria-hidden="true" />
                {footnote}
              </p>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-brand-950/45 dark:text-white/45">
          {footerText}
        </p>
      </main>
    </div>
  );
}

export type { ErrorAction, ErrorTone };
