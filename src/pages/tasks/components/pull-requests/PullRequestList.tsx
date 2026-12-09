import type { GithubPullRequest } from "@/services/github.service";
import { PullRequestRow } from "./PullRequestRow";

type Props = {
  pullRequests: GithubPullRequest[];
  canManage: boolean;
  titulo: string;
  total: number;
  onLink: (pr: GithubPullRequest) => void;
  onLinkTask: (pr: GithubPullRequest) => void;
  onCreateTask: (pr: GithubPullRequest) => void;
};

export function PullRequestList({
  pullRequests,
  canManage,
  titulo,
  total,
  onLink,
  onLinkTask,
  onCreateTask,
}: Props) {
  return (
    <section className="overflow-hidden rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface">
      <header className="flex items-center justify-between gap-2 border-b border-brand-blue-100 bg-brand-blue-50/40 px-4 py-2.5 dark:border-admin-border dark:bg-admin-surface-soft/50">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-brand-950/70 dark:text-white/70">
          {titulo}
        </h2>
        <span className="rounded-full border border-brand-blue-100 bg-white px-2 py-0.5 text-[11px] font-bold text-brand-950/70 dark:border-admin-border dark:bg-admin-surface dark:text-white/70">
          {total}
        </span>
      </header>

      <div className="divide-y divide-brand-blue-100 dark:divide-admin-border">
        {pullRequests.map((pr) => (
          <PullRequestRow
            key={pr.id}
            pr={pr}
            canManage={canManage}
            onLink={onLink}
            onLinkTask={onLinkTask}
            onCreateTask={onCreateTask}
          />
        ))}
      </div>
    </section>
  );
}
