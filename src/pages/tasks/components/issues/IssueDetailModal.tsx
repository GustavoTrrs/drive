import { CalendarClock, CircleDot, ClipboardList, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { Modal } from "@/components/shared/Modal";
import { formatDateTime, formatRelativeTime } from "@/lib/date";
import type { GithubIssue } from "@/services/github.service";
import { IssueActions } from "./IssueActions";
import { IssueLabels } from "./IssueLabels";
import { IssueStatusBadge } from "./IssueStatusBadge";

type Props = {
  issue: GithubIssue;
  canManage: boolean;
  onClose: () => void;
  onCreateTask: (issue: GithubIssue) => void;
  onLinkTask: (issue: GithubIssue) => void;
  onReimport?: (issue: GithubIssue) => void;
};

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-950/45 dark:text-white/45">
        {label}
      </p>
      <div className="mt-1 text-sm text-brand-950 dark:text-white/90">
        {children}
      </div>
    </div>
  );
}

export function IssueDetailModal({
  issue,
  canManage,
  onClose,
  onCreateTask,
  onLinkTask,
  onReimport,
}: Props) {
  return (
    <Modal isOpen onClose={onClose} title={`Issue #${issue.numero}`} width="3xl">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-7 text-brand-950 dark:text-white">
              {issue.titulo}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-brand-950/60 dark:text-white/60">
              <IssueStatusBadge issue={issue} />
              <span className="inline-flex items-center gap-1">
                <CircleDot className="size-3" />
                {issue.repo}
              </span>
              {issue.importIgnored && !issue.tarefaId && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                  Importação ignorada
                </span>
              )}
            </div>
          </div>

          {issue.url && (
            <a
              href={issue.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 px-2.5 py-1.5 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <ExternalLink className="size-3.5" />
              Abrir no GitHub
            </a>
          )}
        </div>

        {issue.labels.length > 0 && <IssueLabels labels={issue.labels} max={12} />}

        <div className="grid gap-4 rounded-admin border border-brand-blue-100 bg-brand-blue-50/30 p-4 dark:border-admin-border dark:bg-admin-surface-soft/40 sm:grid-cols-2">
          <Meta label="Autor">
            {issue.autorLogin ? `@${issue.autorLogin}` : "—"}
          </Meta>
          <Meta label="Responsáveis">
            {issue.assignees.length > 0
              ? issue.assignees.map((login) => `@${login}`).join(", ")
              : "Sem responsável"}
          </Meta>
          <Meta label="Atualizada">
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="size-3.5 text-brand-950/50 dark:text-white/50" />
              {formatDateTime(issue.atualizadoEm)}
            </span>
            <span className="ml-2 text-xs text-brand-950/50 dark:text-white/50">
              ({formatRelativeTime(issue.atualizadoEm)})
            </span>
          </Meta>
          <Meta label="Tarefa vinculada">
            {issue.tarefaId ? (
              `Tarefa #${issue.tarefaId}`
            ) : (
              <span className="inline-flex items-center gap-1 text-brand-950/50 dark:text-white/50">
                <ClipboardList className="size-3.5" />
                Nenhuma tarefa vinculada
              </span>
            )}
          </Meta>
        </div>

        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-950/45 dark:text-white/45">
            Descrição
          </p>
          <div className="max-h-[40vh] overflow-y-auto whitespace-pre-wrap break-words rounded-admin border border-brand-blue-100 bg-white p-4 text-sm leading-6 text-brand-950/85 dark:border-admin-border dark:bg-admin-surface dark:text-white/85">
            {issue.body?.trim() || "Sem descrição."}
          </div>
        </div>

        <div className="flex justify-end border-t border-brand-blue-100 pt-4 dark:border-admin-border">
          <IssueActions
            issue={issue}
            canManage={canManage}
            onCreateTask={onCreateTask}
            onLinkTask={onLinkTask}
            onReimport={onReimport}
          />
        </div>
      </div>
    </Modal>
  );
}
