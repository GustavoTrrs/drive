import { Link } from "react-router-dom";
import { ClipboardList, ExternalLink, Plus, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GithubPullRequest } from "@/services/github.service";

type Props = {
  pr: GithubPullRequest;
  canManage: boolean;
  onLink: (pr: GithubPullRequest) => void;
  onLinkTask: (pr: GithubPullRequest) => void;
  onCreateTask: (pr: GithubPullRequest) => void;
  compact?: boolean;
};

export function PullRequestActions({
  pr,
  canManage,
  onLink,
  onLinkTask,
  onCreateTask,
  compact = false,
}: Props) {
  const actionClasses =
    "inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 px-2 py-1 text-[11px] font-semibold text-brand-950 transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover";
  const iconClasses =
    "inline-flex size-7 items-center justify-center rounded-admin border border-brand-blue-100 text-brand-950 transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover";

  return (
    <div
      className={cn(
        "flex flex-wrap gap-1.5",
        compact ? "justify-start sm:justify-end" : "justify-end"
      )}
    >
      {pr.tarefaId ? (
        <Link to={`/admin/tasks/${pr.tarefaId}/edit`} className={actionClasses}>
          <ClipboardList className="size-3.5" />
          Ver tarefa
        </Link>
      ) : (
        canManage && (
          <>
            <button
              type="button"
              onClick={() => onCreateTask(pr)}
              className={actionClasses}
            >
              <Plus className="size-3.5" />
              Criar tarefa
            </button>
            <button
              type="button"
              onClick={() => onLinkTask(pr)}
              className={actionClasses}
            >
              <ClipboardList className="size-3.5" />
              Vincular tarefa
            </button>
          </>
        )
      )}

      {canManage && (
        <button
          type="button"
          onClick={() => onLink(pr)}
          title="Vincular autor ao membro"
          aria-label="Vincular autor ao membro"
          className={compact ? iconClasses : actionClasses}
        >
          <UserRound className="size-3.5" />
          {!compact && "Vincular autor"}
        </button>
      )}

      {pr.url && (
        <a
          href={pr.url}
          target="_blank"
          rel="noreferrer"
          title="Abrir no GitHub"
          aria-label="Abrir no GitHub"
          className={compact ? iconClasses : actionClasses}
        >
          <ExternalLink className="size-3.5" />
          {!compact && "GitHub"}
        </a>
      )}
    </div>
  );
}
