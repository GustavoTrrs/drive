import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  to: string;
  published: boolean;
  className?: string;
}

const base =
  "flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors dark:text-white/90";

export function ViewPublicButton({ to, published, className }: Props) {
  if (!published) {
    return (
      <span
        role="button"
        aria-disabled="true"
        aria-label="Visualizar no site (indisponível: rascunho)"
        title="Publique para visualizar no site"
        className={cn(base, "cursor-not-allowed opacity-40", className)}
      >
        <ExternalLink className="size-4" />
      </span>
    );
  }

  return (
    <a
      href={to}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Visualizar no site (abre em nova aba)"
      title="Visualizar no site"
      className={cn(
        base,
        "hover:bg-brand-blue-50 hover:text-brand-blue dark:hover:bg-brand-electric/20 dark:hover:text-brand-300",
        className
      )}
    >
      <ExternalLink className="size-4" />
    </a>
  );
}