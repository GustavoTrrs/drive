import { formatDateTime, formatRelativeTime } from "@/lib/date";
import type { GithubIssue } from "@/services/github.service";
import { IssueActions } from "./IssueActions";
import { IssueLabels } from "./IssueLabels";
import { IssueStatusIcon } from "./IssueStatusIcon";

type Props = {
  issue: GithubIssue;
  canManage: boolean;
  onCreateTask: (issue: GithubIssue) => void;
  onLinkTask: (issue: GithubIssue) => void;
  onReimport?: (issue: GithubIssue) => void;
  onOpen: (issue: GithubIssue) => void;
};

function Assignees({ logins }: { logins: string[] }) {
  if (logins.length === 0) {
    return <span className="text-brand-950/45 dark:text-white/45">Sem responsável</span>;
  }

  const visiveis = logins.slice(0, 2);
  const restantes = logins.length - visiveis.length;

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5">
      {visiveis.map((login) => (
        <span key={login} className="text-brand-950/75 dark:text-white/75">
          @{login}
        </span>
      ))}
      {restantes > 0 && (
        <span
          title={logins.slice(2).map((login) => `@${login}`).join(", ")}
          className="text-brand-950/50 dark:text-white/50"
        >
          +{restantes}
        </span>
      )}
    </span>
  );
}

export function IssueRow({
  issue,
  canManage,
  onCreateTask,
  onLinkTask,
  onReimport,
  onOpen,
}: Props) {
  return (
    <article className="group flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-brand-blue-50/40 dark:hover:bg-white/[0.035] sm:flex-row sm:items-start sm:gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <IssueStatusIcon issue={issue} className="mt-0.5" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <button
              type="button"
              onClick={() => onOpen(issue)}
              className="max-w-full truncate text-left text-sm font-semibold text-brand-950 transition-colors hover:text-brand-blue hover:underline dark:text-white dark:hover:text-brand-300"
            >
              {issue.titulo}
            </button>
            <span className="shrink-0 text-xs font-medium text-brand-950/45 dark:text-white/45">
              #{issue.numero}
            </span>
          </div>

          <p className="mt-0.5 truncate text-[11px] text-brand-950/55 dark:text-white/55">
            {issue.repo}
          </p>

          {issue.importIgnored && !issue.tarefaId && (
            <span className="mt-1 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
              Importação ignorada
            </span>
          )}

          {issue.labels.length > 0 && (
            <IssueLabels labels={issue.labels} className="mt-2" />
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-brand-950/60 dark:text-white/60 sm:hidden">
            <span>{issue.autorLogin ? `@${issue.autorLogin}` : "—"}</span>
            <Assignees logins={issue.assignees} />
            <span title={formatDateTime(issue.atualizadoEm)}>
              atualizada {formatRelativeTime(issue.atualizadoEm)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 pl-7 sm:items-end sm:pl-0">
        <div className="hidden items-center gap-3 text-[11px] text-brand-950/60 dark:text-white/60 sm:flex">
          <Assignees logins={issue.assignees} />
          <span
            className="whitespace-nowrap"
            title={formatDateTime(issue.atualizadoEm)}
          >
            atualizada {formatRelativeTime(issue.atualizadoEm)}
          </span>
        </div>

        <IssueActions
          issue={issue}
          canManage={canManage}
          onCreateTask={onCreateTask}
          onLinkTask={onLinkTask}
          onReimport={onReimport}
          compact
        />
      </div>
    </article>
  );
}
