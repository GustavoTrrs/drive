import { Link } from "react-router-dom";
import {
  CircleDot,
  GitPullRequest,
  LayoutGrid,
  List,
  Repeat,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export type TaskScope = "empresa" | "projetos";
type ActiveTab = "quadro" | "lista" | "fixas" | "issues" | "pull-requests";

type Props = {
  scope: TaskScope;
  active: ActiveTab;
};

const base =
  "inline-flex items-center gap-1.5 rounded-admin px-4 py-2 text-sm font-semibold transition-colors";
const activeClass = "bg-brand-blue text-white dark:bg-brand-violet";
const idleClass =
  "text-brand-950/70 hover:text-brand-950 dark:text-white/70 dark:hover:text-white";

type Tab = {
  key: ActiveTab;
  label: string;
  to: string;
  icon: typeof LayoutGrid;
};

export function TasksTabs({ scope, active }: Props) {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("TASKS_MANAGE");

  const empresaTabs: Tab[] = [
    { key: "quadro", label: "Quadro", to: "/admin/tasks", icon: LayoutGrid },
    { key: "lista", label: "Lista", to: "/admin/tasks/lista", icon: List },
    ...(canManage
      ? [
          {
            key: "fixas" as const,
            label: "Fixas",
            to: "/admin/tasks/fixas",
            icon: Repeat,
          },
        ]
      : []),
  ];

  const projetoTabs: Tab[] = [
    {
      key: "quadro",
      label: "Quadro",
      to: "/admin/tasks/projetos",
      icon: LayoutGrid,
    },
    {
      key: "lista",
      label: "Lista",
      to: "/admin/tasks/projetos/lista",
      icon: List,
    },
    {
      key: "issues",
      label: "Issues",
      to: "/admin/tasks/issues",
      icon: CircleDot,
    },
    {
      key: "pull-requests",
      label: "Pull requests",
      to: "/admin/tasks/pull-requests",
      icon: GitPullRequest,
    },
  ];

  const tabs = scope === "empresa" ? empresaTabs : projetoTabs;

  return (
    <div
      role="tablist"
      aria-label={
        scope === "empresa"
          ? "Visualizações das tarefas da empresa"
          : "Visualizações das tarefas de projetos"
      }
      className="mb-5 inline-flex w-fit flex-wrap rounded-admin border border-brand-blue-100 bg-white p-1 shadow-card dark:border-admin-border dark:bg-admin-surface"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.key}
            to={tab.to}
            role="tab"
            aria-selected={active === tab.key}
            className={cn(base, active === tab.key ? activeClass : idleClass)}
          >
            <Icon className="size-4" />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
