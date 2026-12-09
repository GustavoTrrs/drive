import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Star,
  Users,
} from "lucide-react";
import type { MemberAdminBackend } from "@/services/members.service";
import type { TeamTask } from "@/services/tasks.service";
import { cn } from "@/lib/utils";
import type { DashboardStats } from "./types";

type DashboardKpisProps = {
  stats: DashboardStats;
  members: MemberAdminBackend[];
  tasks: TeamTask[];
  loading: boolean;
  isAdmin: boolean;
};

function MetricCard({
  to,
  icon: Icon,
  label,
  value,
  hint,
  children,
  accent,
  loading,
}: {
  to: string;
  icon: typeof BookOpen;
  label: string;
  value: number | string;
  hint: string;
  children?: ReactNode;
  accent: "blue" | "purple" | "navy";
  loading: boolean;
}) {
  const iconClasses = {
    blue: "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-blue-200",
    purple: "bg-brand-50 text-brand-700 dark:bg-brand-violet/20 dark:text-brand-200",
    navy: "bg-brand-blue-100 text-brand-950 dark:bg-brand-magenta/15 dark:text-brand-200",
  };

  return (
    <Link
      to={to}
      className="group flex flex-col rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card sm:p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-admin sm:size-11",
            iconClasses[accent]
          )}
        >
          <Icon className="size-5" />
        </span>
        <ArrowRight className="size-4 text-brand-blue transition-transform group-hover:translate-x-0.5 dark:text-brand-200" />
      </div>

      <p className="mt-4 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:mt-5 sm:text-4xl">
        {loading ? "—" : value}
      </p>
      <p className="mt-1 text-sm font-semibold text-brand-950 dark:text-white">
        {label}
      </p>
      <p className="mt-1 text-xs font-medium text-brand-950/80 dark:text-white/90">
        {hint}
      </p>

      {children && <div className="mt-auto pt-4">{children}</div>}
    </Link>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-brand-electric/15">
      <div
        className="h-full rounded-full bg-[linear-gradient(90deg,#0047ff,#7c3aed)] dark:bg-[linear-gradient(90deg,#145cee,#6a2ceb,#ac07e6)]"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function DashboardKpis({
  stats,
  members,
  tasks,
  loading,
  isAdmin,
}: DashboardKpisProps) {
  const postsTotal = stats.postsPublicados + stats.postsRascunho;
  const casesTotal = stats.casesPublicados + stats.casesRascunho;
  const postsProgress = postsTotal > 0 ? (stats.postsPublicados / postsTotal) * 100 : 0;
  const casesProgress = casesTotal > 0 ? (stats.casesPublicados / casesTotal) * 100 : 0;

  const pendingInvites = members.filter((member) => !member.emailVerified).length;
  const membersPreview = members.slice(0, 4);

  const tasksDone = tasks.filter((task) => task.status === "DONE").length;
  const tasksInProgress = tasks.filter((task) => task.status === "IN_PROGRESS").length;
  const tasksTodo = tasks.filter((task) => task.status === "TODO").length;
  const tasksTotal = tasks.length;
  const percent = (count: number) =>
    tasksTotal > 0 ? `${(count / tasksTotal) * 100}%` : "0%";

  return (
    <section
      aria-busy={loading}
      className={cn(
        "mt-6 grid grid-cols-2 gap-3 sm:gap-4",
        isAdmin && "xl:grid-cols-4"
      )}
    >
      <MetricCard
        to="/admin/blog"
        icon={BookOpen}
        label="Blog"
        value={postsTotal}
        hint={`${stats.postsPublicados} publicados · ${stats.postsRascunho} rascunhos`}
        accent="blue"
        loading={loading}
      >
        <ProgressBar value={postsProgress} />
      </MetricCard>

      <MetricCard
        to="/admin/cases"
        icon={Star}
        label="Cases de sucesso"
        value={casesTotal}
        hint={`${stats.casesPublicados} publicados · ${stats.casesRascunho} rascunhos`}
        accent="purple"
        loading={loading}
      >
        <ProgressBar value={casesProgress} />
      </MetricCard>

      {isAdmin && (
        <MetricCard
          to="/admin/members"
          icon={Users}
          label="Equipe"
          value={members.length}
          hint={
            pendingInvites > 0
              ? `${pendingInvites} ${pendingInvites === 1 ? "convite pendente" : "convites pendentes"}`
              : "Nenhum convite pendente"
          }
          accent="blue"
          loading={loading}
        >
          <div className="flex items-center">
            {membersPreview.length === 0 ? (
              <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                Nenhum membro cadastrado.
              </span>
            ) : (
              membersPreview.map((member, index) => (
                <span
                  key={member.id}
                  title={member.nome}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border-2 border-white bg-brand-blue-50 text-[10px] font-bold uppercase text-brand-blue dark:border-brand-navy dark:bg-brand-magenta/20 dark:text-brand-200",
                    index > 0 && "-ml-2"
                  )}
                >
                  {(member.nome || member.email).slice(0, 2)}
                </span>
              ))
            )}
          </div>
        </MetricCard>
      )}

      {isAdmin && (
        <MetricCard
          to="/admin/tasks"
          icon={ClipboardList}
          label="Tarefas"
          value={tasksTotal}
          hint={`${tasksInProgress} em andamento · ${tasksDone} concluídas`}
          accent="navy"
          loading={loading}
        >
          {tasksTotal === 0 ? (
            <p className="text-[11px] font-medium text-brand-950/80 dark:text-white/90">
              Nenhuma tarefa cadastrada.
            </p>
          ) : (
            <div className="space-y-2">
              <div className="flex h-1.5 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-brand-electric/15">
                <span
                  className="h-full bg-brand-blue dark:bg-brand-electric"
                  style={{ width: percent(tasksDone) }}
                />
                <span
                  className="h-full bg-brand-700 dark:bg-brand-violet"
                  style={{ width: percent(tasksInProgress) }}
                />
                <span
                  className="h-full bg-brand-200 dark:bg-brand-magenta/70"
                  style={{ width: percent(tasksTodo) }}
                />
              </div>
              <p className="text-[11px] font-medium text-brand-950/80 dark:text-white/90">
                {tasksTodo} a fazer · {tasksInProgress} andamento · {tasksDone} concluídas
              </p>
            </div>
          )}
        </MetricCard>
      )}
    </section>
  );
}
