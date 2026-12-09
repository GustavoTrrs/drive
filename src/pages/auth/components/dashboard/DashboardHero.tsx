import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Pencil } from "lucide-react";
import type { MemberAdminBackend } from "@/services/members.service";
import type { TeamTask } from "@/services/tasks.service";
import { HexagonDecor } from "./HexagonDecor";
import type { DashboardStats } from "./types";

type DashboardHeroProps = {
  userName: string;
  stats: DashboardStats;
  members: MemberAdminBackend[];
  tasks: TeamTask[];
  loading: boolean;
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function plural(count: number, singular: string, pluralForm: string) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function DashboardHero({
  userName,
  stats,
  members,
  tasks,
  loading,
}: DashboardHeroProps) {
  const today = capitalize(
    new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    }).format(new Date())
  );

  const posts = stats.postsPublicados + stats.postsRascunho;
  const cases = stats.casesPublicados + stats.casesRascunho;
  const drafts = stats.postsRascunho + stats.casesRascunho;
  const pendingInvites = members.filter((member) => !member.emailVerified).length;
  const inProgress = tasks.filter((task) => task.status === "IN_PROGRESS").length;

  const summaryParts: string[] = [];
  if (drafts > 0) summaryParts.push(plural(drafts, "rascunho", "rascunhos"));
  if (pendingInvites > 0) {
    summaryParts.push(plural(pendingInvites, "convite pendente", "convites pendentes"));
  }
  if (inProgress > 0) {
    summaryParts.push(plural(inProgress, "tarefa em andamento", "tarefas em andamento"));
  }

  const summary =
    summaryParts.length > 0
      ? `Você tem ${summaryParts.join(", ")}.`
      : "Tudo em dia por aqui. Bom trabalho!";

  return (
    <section className="admin-dashboard-hero relative overflow-hidden rounded-admin border border-white/10 p-6 text-white shadow-xl shadow-brand-navy/30 sm:p-8">
      <HexagonDecor className="hidden -right-20 top-1/2 h-[560px] w-[560px] -translate-y-1/2 sm:block" />
      <HexagonDecor className="-right-16 -top-20 h-72 w-72 opacity-50 sm:hidden" />

      <div className="relative z-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-blue-200">
          {today}
        </p>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          Olá, {userName}.
        </h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-white/90">
          {loading ? "Carregando o resumo do painel..." : summary}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { label: posts === 1 ? "post" : "posts", value: posts },
            { label: cases === 1 ? "case" : "cases", value: cases },
            {
              label: members.length === 1 ? "membro" : "membros",
              value: members.length,
            },
          ].map((chip) => (
            <span
              key={chip.label}
              className="inline-flex items-center gap-2 rounded-admin border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold"
            >
              <span className="font-heading text-sm font-bold">
                {loading ? "—" : chip.value}
              </span>
              <span className="text-white/90">{chip.label}</span>
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/admin/blog/new"
            className="inline-flex items-center gap-2 rounded-admin bg-white px-5 py-3 text-sm font-semibold text-brand-blue shadow-lg shadow-black/10 transition-colors hover:bg-brand-blue-50"
          >
            <Pencil className="size-4" />
            Novo post
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-admin border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Ver site
            <ExternalLink className="size-4" />
          </Link>
          <Link
            to="/admin/tasks"
            className="group inline-flex items-center gap-1.5 px-1 py-2 text-sm font-semibold text-white/90 transition-colors hover:text-white"
          >
            Abrir tarefas
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
