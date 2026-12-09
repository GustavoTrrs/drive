import { Link } from "react-router-dom";
import { ClipboardList, ExternalLink, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GithubIssue } from "@/services/github.service";

type Props = {
  issue: GithubIssue;
  canManage: boolean;
  onCreateTask: (issue: GithubIssue) => void;
  compact?: boolean;
};

export function IssueActions({
  issue,
  canManage,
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
      {issue.tarefaId ? (
        <Link to={`/admin/tasks/${issue.tarefaId}/edit`} className={actionClasses}>
          <ClipboardList className="size-3.5" />
          Ver tarefa
        </Link>
      ) : (
        canManage && (
          <button
            type="button"
            onClick={() => onCreateTask(issue)}
            className={actionClasses}
          >
            <Plus className="size-3.5" />
            Criar tarefa
          </button>
        )
      )}

      {issue.url && (
        <a
          href={issue.url}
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
