import { GitPullRequest } from "lucide-react";
import { formatDateTime, formatRelativeTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { GithubPullRequest } from "@/services/github.service";
import { PullRequestActions } from "./PullRequestActions";
import { PullRequestStatusBadge } from "./PullRequestStatusBadge";

type Props = {
  pr: GithubPullRequest;
  canManage: boolean;
  onLink: (pr: GithubPullRequest) => void;
  onLinkTask: (pr: GithubPullRequest) => void;
  onCreateTask: (pr: GithubPullRequest) => void;
};

function corDoIcone(pr: GithubPullRequest) {
  if (pr.merged) return "text-purple-600 dark:text-purple-300";
  if (pr.estado === "closed") return "text-red-600 dark:text-red-300";
  if (pr.rascunho) return "text-brand-950/45 dark:text-white/45";
  return "text-emerald-600 dark:text-emerald-400";
}

export function PullRequestRow({
  pr,
  canManage,
  onLink,
  onLinkTask,
  onCreateTask,
}: Props) {
  const titulo = `#${pr.numero} ${pr.titulo}`;

  return (
    <article className="group flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-brand-blue-50/40 dark:hover:bg-white/[0.035] sm:flex-row sm:items-start sm:gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <GitPullRequest
          className={cn("mt-0.5 size-4 shrink-0", corDoIcone(pr))}
          aria-hidden="true"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {pr.url ? (
              <a
                href={pr.url}
                target="_blank"
                rel="noreferrer"
                className="max-w-full truncate text-sm font-semibold text-brand-950 transition-colors hover:text-brand-blue hover:underline dark:text-white dark:hover:text-brand-300"
              >
                {titulo}
              </a>
            ) : (
              <span className="max-w-full truncate text-sm font-semibold text-brand-950 dark:text-white">
                {titulo}
              </span>
            )}
            {pr.rascunho && (
              <span className="rounded-full border border-brand-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-950/60 dark:border-admin-border dark:text-white/60">
                rascunho
              </span>
            )}
          </div>

          <p className="mt-0.5 truncate text-[11px] text-brand-950/55 dark:text-white/55">
            {pr.repo}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <PullRequestStatusBadge pr={pr} />
            <span className="text-[11px] text-brand-950/60 dark:text-white/60">
              {pr.membroNome ? (
                <span className="inline-flex items-center gap-1 text-brand-950/80 dark:text-white/80">
                  {pr.membroNome}
                </span>
              ) : (
                <>
                  {pr.autorLogin ? `@${pr.autorLogin}` : "—"}
                  <span className="ml-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                    não vinculado
                  </span>
                </>
              )}
            </span>
            <span
              className="text-[11px] text-brand-950/55 dark:text-white/55 sm:hidden"
              title={formatDateTime(pr.atualizadoEm)}
            >
              atualizado {formatRelativeTime(pr.atualizadoEm)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 pl-7 sm:items-end sm:pl-0">
        <span
          className="hidden whitespace-nowrap text-[11px] text-brand-950/55 dark:text-white/55 sm:inline"
          title={formatDateTime(pr.atualizadoEm)}
        >
          atualizado {formatRelativeTime(pr.atualizadoEm)}
        </span>

        <PullRequestActions
          pr={pr}
          canManage={canManage}
          onLink={onLink}
          onLinkTask={onLinkTask}
          onCreateTask={onCreateTask}
          compact
        />
      </div>
    </article>
  );
}
