import { Link } from "react-router-dom";
import {
  ChevronRight,
  FileText,
  FolderKanban,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  clientId: number;
  projectsCount: number;
  contractsCount: number;
  openInstallmentsCount: number;
  showProjects: boolean;
  showFinance: boolean;
  className?: string;
};

type QuickLinkItem = {
  to: string;
  icon: LucideIcon;
  label: string;
  value: number;
};

function QuickLink({ item }: { item: QuickLinkItem }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className="group flex items-center gap-2.5 rounded-admin border border-brand-blue-100 bg-white px-3 py-2.5 transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50/50 dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50 dark:hover:bg-admin-surface-hover"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
          {item.label}
        </span>
        <span className="block text-base font-bold leading-tight text-brand-950 dark:text-white">
          {item.value}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-brand-950/30 transition-transform group-hover:translate-x-0.5 dark:text-white/30" />
    </Link>
  );
}

export function ClientQuickLinks({
  clientId,
  projectsCount,
  contractsCount,
  openInstallmentsCount,
  showProjects,
  showFinance,
  className,
}: Props) {
  const items: QuickLinkItem[] = [];

  if (showProjects) {
    items.push({
      to: `/admin/projetos?clienteId=${clientId}`,
      icon: FolderKanban,
      label: "Projetos",
      value: projectsCount,
    });
  }

  if (showFinance) {
    items.push({
      to: `/admin/contratos?clienteId=${clientId}`,
      icon: FileText,
      label: "Contratos ativos",
      value: contractsCount,
    });
    items.push({
      to: `/admin/faturas?clienteId=${clientId}`,
      icon: Receipt,
      label: "Faturas em aberto",
      value: openInstallmentsCount,
    });
  }

  if (items.length === 0) return null;

  return (
    <div className={cn("grid grid-cols-1 gap-2 sm:grid-cols-3", className)}>
      {items.map((item) => (
        <QuickLink key={item.to} item={item} />
      ))}
    </div>
  );
}
