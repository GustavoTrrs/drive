import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import type React from "react";

type CTAButtonProps = {
  to: string;
  children: React.ReactNode;
  variant?: "primary" | "outline";
  accent?: "purple" | "blue" | "spectrum";
  spectrumDark?: boolean;
  size?: "default" | "lg";
};

export function CTAButton({
  to,
  children,
  variant = "primary",
  accent = "purple",
  spectrumDark = false,
  size = "default",
}: CTAButtonProps) {
  const large = size === "lg";
  const primaryClass =
    accent === "spectrum"
      ? "bg-brand-700 text-white shadow-lg shadow-violet-700/20 hover:-translate-y-0.5 hover:bg-brand-800 home-spectrum-surface dark:shadow-brand-magenta/25 dark:hover:brightness-110"
      : accent === "blue"
        ? "bg-brand-blue text-white shadow-lg shadow-brand-blue/20 hover:-translate-y-0.5 hover:bg-brand-blue-deep dark:bg-brand-700 dark:shadow-brand-700/25 dark:hover:bg-brand-600"
        : "bg-brand-700 text-white shadow-lg shadow-violet-700/20 hover:-translate-y-0.5 hover:bg-brand-800 dark:bg-brand-blue dark:shadow-brand-blue/25 dark:hover:bg-brand-blue-deep";

  const outlineClass =
    accent === "spectrum"
      ? "border border-brand-200 bg-transparent text-brand-700 hover:bg-brand-50 dark:border-brand-electric/60 dark:text-white dark:hover:bg-brand-electric/10"
      : accent === "blue"
        ? "border border-brand-blue-200 bg-transparent text-brand-blue hover:bg-brand-blue-50 dark:border-brand-200/40 dark:text-brand-300 dark:hover:bg-brand-700/10"
        : "border border-brand-200 bg-transparent text-brand-700 hover:bg-brand-50 dark:border-brand-blue-200/40 dark:text-brand-blue-200 dark:hover:bg-brand-blue/10";

  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 dark:focus-visible:ring-brand-300",
        large ? "px-6 py-3.5 text-base" : "px-5 py-3 text-[15px]",
        variant === "primary" && primaryClass,
        variant === "outline" && outlineClass,
        spectrumDark &&
          "home-spectrum-surface dark:shadow-brand-magenta/25 dark:hover:brightness-110"
      )}
    >
      {children}
    </Link>
  );
}
