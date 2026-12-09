import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type IconTileProps = {
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  tone?: "blue" | "magenta" | "neutral";
  className?: string;
};

const sizeClasses = {
  sm: "size-9",
  md: "size-10",
  lg: "size-12",
  xl: "size-14",
};

const toneClasses = {
  blue: "border-brand-blue-200 bg-white text-brand-electric dark:border-brand-electric/35 dark:bg-brand-electric/10 dark:text-brand-blue-200",
  magenta:
    "border-brand-magenta/30 bg-white text-brand-magenta dark:border-brand-magenta/40 dark:bg-brand-magenta/15 dark:text-brand-200",
  neutral:
    "border-border-soft bg-white text-brand-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-white",
};

export function IconTile({
  children,
  size = "md",
  tone = "blue",
  className,
}: IconTileProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-none border",
        sizeClasses[size],
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
