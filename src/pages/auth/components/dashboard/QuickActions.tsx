import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Briefcase,
  ClipboardList,
  ExternalLink,
  Pencil,
  Star,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";

type QuickActionsProps = {
  isAdmin: boolean;
};

const actions = [
  {
    to: "/admin/blog/new",
    label: "Novo post",
    description: "Publicar no blog",
    icon: Pencil,
    accent: "blue" as const,
    adminOnly: false,
  },
  {
    to: "/admin/cases/new",
    label: "Novo case",
    description: "Adicionar ao portfólio",
    icon: Star,
    accent: "purple" as const,
    adminOnly: false,
  },
  {
    to: "/admin/services/new",
    label: "Novo serviço",
    description: "Cadastrar solução",
    icon: Briefcase,
    accent: "blue" as const,
    adminOnly: false,
  },
  {
    to: "/admin/members/invite",
    label: "Convidar membro",
    description: "Ampliar a equipe",
    icon: UserPlus,
    accent: "purple" as const,
    adminOnly: true,
  },
  {
    to: "/admin/tasks/new",
    label: "Nova tarefa",
    description: "Organizar a entrega",
    icon: ClipboardList,
    accent: "blue" as const,
    adminOnly: true,
  },
  {
    to: "/",
    label: "Ver site",
    description: "Abrir a página pública",
    icon: ExternalLink,
    accent: "purple" as const,
    adminOnly: false,
  },
];

export function QuickActions({ isAdmin }: QuickActionsProps) {
  const visible = actions.filter((action) => !action.adminOnly || isAdmin);

  return (
    <section className="mt-8">
      <div className="mb-4">
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-brand-950 dark:text-white">
          Ações rápidas
        </h2>
        <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
          Comece uma nova entrega ou abra o site.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              to={action.to}
              className="group flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50"
            >
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-admin",
                  action.accent === "blue"
                    ? "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-blue-200"
                    : "bg-brand-50 text-brand-700 dark:bg-brand-magenta/15 dark:text-brand-300"
                )}
              >
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm font-semibold text-brand-950 dark:text-white">
                  {action.label}
                </p>
                <p className="mt-0.5 truncate text-xs font-medium text-brand-950/80 dark:text-white/90">
                  {action.description}
                </p>
              </div>
              <ArrowUpRight className="size-4 shrink-0 text-brand-blue transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-brand-300" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
