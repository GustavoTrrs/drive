import { cn } from "@/lib/utils";
import type { GithubPullRequest } from "@/services/github.service";

type Props = {
  pr: Pick<GithubPullRequest, "merged" | "estado" | "rascunho">;
};

export function PullRequestStatusBadge({ pr }: Props) {
  const [rotulo, classes] = pr.merged
    ? [
        "Merged",
        "border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/40 dark:bg-purple-500/10 dark:text-purple-200",
      ]
    : pr.estado === "open"
      ? [
          pr.rascunho ? "Rascunho" : "Aberta",
          "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
        ]
      : [
          "Fechada",
          "border-brand-blue-100 bg-brand-blue-50/60 text-brand-950/60 dark:border-admin-border dark:bg-white/5 dark:text-white/60",
        ];

  return (
    <span
      className={cn(
        "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
        classes
      )}
    >
      {rotulo}
    </span>
  );
}
