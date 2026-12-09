import type React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { IconTile } from "@/components/shared/IconTile";

type BaseCardProps = {
  icon?: React.ReactNode;
  title: string;
  description: string;
  footer?: React.ReactNode;
  accent?: "blue" | "purple";
  className?: string;
};

export function BaseCard({
  icon,
  title,
  description,
  footer,
  accent = "blue",
  className,
}: BaseCardProps) {
  const isBlue = accent === "blue";

  return (
    <Card
      className={cn(
        "group flex flex-col rounded-2xl border border-border-soft bg-white shadow-card ring-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.04] [--card-spacing:--spacing(8)]",
        isBlue
          ? "hover:border-brand-blue-200 dark:hover:border-brand-electric/60"
          : "hover:border-violet-300 dark:hover:border-brand-magenta/60",
        className
      )}
    >
      <CardHeader className="gap-8">
        {icon && (
          <IconTile
            size="xl"
            tone={isBlue ? "blue" : "magenta"}
            className="mx-auto"
          >
            {icon}
          </IconTile>
        )}
        <CardTitle className="text-center text-xl text-brand-950 dark:text-white">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        <CardDescription className="text-center text-base leading-7 text-text-muted dark:text-white">
          {description}
        </CardDescription>
      </CardContent>
      {footer && (
        <CardFooter className="mt-auto border-border-soft pt-4 dark:border-white/10 dark:bg-white/[0.03]">
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}
