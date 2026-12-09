import { cn } from "@/lib/utils";
import type { GithubIssue } from "@/services/github.service";

type Props = {
  issue: Pick<GithubIssue, "estado">;
};

export function IssueStatusBadge({ issue }: Props) {
  const [rotulo, classes] =
    issue.estado === "open"
      ? [
          "Aberta",
          "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
        ]
      : [
          "Fechada",
          "border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/40 dark:bg-purple-500/10 dark:text-purple-200",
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
