import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileEdit,
  FileText,
  Mail,
} from "lucide-react";
import type { MemberAdminBackend } from "@/services/members.service";
import type { TeamTask } from "@/services/tasks.service";
import type { DashboardStats } from "./types";

type PendingPanelProps = {
  stats: DashboardStats;
  members: MemberAdminBackend[];
  tasks: TeamTask[];
  loading: boolean;
  isAdmin: boolean;
};

export function PendingPanel({
  stats,
  members,
  tasks,
  loading,
  isAdmin,
}: PendingPanelProps) {
  const pendingInvites = members.filter((member) => !member.emailVerified).length;
  const inProgress = tasks.filter((task) => task.status === "IN_PROGRESS").length;

  const items = [
    {
      label: "Posts em rascunho",
      count: stats.postsRascunho,
      to: "/admin/blog",
      icon: FileEdit,
      visible: true,
    },
    {
      label: "Cases em rascunho",
      count: stats.casesRascunho,
      to: "/admin/cases",
      icon: FileText,
      visible: true,
    },
    {
      label: "Convites pendentes",
      count: pendingInvites,
      to: "/admin/members",
      icon: Mail,
      visible: isAdmin,
    },
    {
      label: "Tarefas em andamento",
      count: inProgress,
      to: "/admin/tasks",
      icon: ClipboardList,
      visible: isAdmin,
    },
  ].filter((item) => item.visible && item.count > 0);

  return (
    <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Pendências
          </h2>
          <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
            O que precisa da sua atenção agora.
          </p>
        </div>
        <span className="flex size-9 items-center justify-center rounded-admin bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-magenta/15 dark:text-brand-300">
          {loading ? (
            "—"
          ) : items.length === 0 ? (
            <CheckCircle2 className="size-4" />
          ) : (
            items.reduce((total, item) => total + item.count, 0)
          )}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {loading ? (
          <>
            <div className="h-12 animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
            <div className="h-12 animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15" />
          </>
        ) : items.length === 0 ? (
          <div className="flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/60 px-4 py-4 dark:border-admin-border dark:bg-admin-surface">
            <CheckCircle2 className="size-5 shrink-0 text-brand-blue dark:text-brand-300" />
            <div>
              <p className="text-sm font-semibold text-brand-950 dark:text-white">
                Tudo em dia
              </p>
              <p className="text-xs text-brand-950/80 dark:text-white/90">
                Nenhuma pendência no momento.
              </p>
            </div>
          </div>
        ) : (
          items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className="group flex items-center gap-3 rounded-admin border border-brand-100 bg-brand-50/50 px-3 py-3 transition-colors hover:border-brand-300 hover:bg-brand-50 dark:border-brand-violet/25 dark:bg-brand-magenta/10 dark:hover:border-brand-magenta/50 dark:hover:bg-brand-magenta/15"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-admin bg-white text-brand-700 shadow-sm dark:bg-brand-electric/15 dark:text-brand-300">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-brand-950 dark:text-white">
                  {item.label}
                </span>
                <span className="rounded-admin bg-brand-700 px-2 py-0.5 text-xs font-bold text-white">
                  {item.count}
                </span>
                <ArrowRight className="size-4 shrink-0 text-brand-700 transition-transform group-hover:translate-x-0.5 dark:text-brand-300" />
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
}
