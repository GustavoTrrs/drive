import { createElement } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { getIcon } from "@/utils/icons";
import type { ServiceBackend } from "@/services/services.service";
import { IconTile } from "@/components/shared/IconTile";

type ServiceCardProps = {
  service: ServiceBackend;
  index?: number;
  size?: "default" | "lg";
  accentMode?: "default" | "home";
};

export function ServiceCard({
  service,
  index = 0,
  size = "default",
  accentMode = "default",
}: ServiceCardProps) {
  const large = size === "lg";
  const Icon = getIcon(service.icone);
  const icon = Icon
    ? createElement(Icon, { className: "size-6" })
    : createElement(Sparkles, { className: "size-6" });
  const isBlue = index % 2 === 1;
  const homeAccent = accentMode === "home";

  const hoverClasses = homeAccent
    ? isBlue
      ? "hover:border-brand-blue-200 dark:hover:border-brand-electric/60"
      : "hover:border-violet-300 dark:hover:border-brand-magenta/60"
    : isBlue
      ? "hover:border-brand-blue-200 dark:hover:border-brand-400/60"
      : "hover:border-violet-300 dark:hover:border-brand-blue-200/60";

  const linkClasses = homeAccent
    ? isBlue
      ? "text-brand-blue hover:text-brand-blue-deep dark:text-white dark:hover:text-brand-magenta"
      : "text-brand-700 hover:text-brand-800 dark:text-white dark:hover:text-brand-magenta"
    : isBlue
      ? "text-brand-blue hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      : "text-brand-700 hover:text-brand-800 dark:text-brand-blue-200 dark:hover:text-brand-blue-100";

  return (
    <article
      className={`group flex h-full flex-col rounded-2xl border border-border-soft bg-white p-6 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.04] ${hoverClasses}`}
    >
      <IconTile size="lg" tone={isBlue ? "blue" : "magenta"}>
        {icon}
      </IconTile>

      <h3
        className={`mt-5 font-heading font-semibold text-brand-950 dark:text-white ${
          large ? "text-xl" : "text-lg"
        }`}
      >
        {service.nome}
      </h3>

      <p
        className={`mt-3 flex-1 text-text-muted dark:text-white ${
          large ? "text-lg leading-7" : "text-base leading-6"
        }`}
      >
        {service.descricaoCurta}
      </p>

      <Link
        to={service.ctaLink || "/contato"}
        className={`mt-5 inline-flex items-center gap-2 font-semibold transition ${
          large ? "text-base" : "text-[15px]"
        } ${linkClasses}`}
      >
        {service.ctaTexto || "Saiba mais"}
        <ArrowRight className="size-4" />
      </Link>
    </article>
  );
}
