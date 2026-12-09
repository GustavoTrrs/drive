import { CircleCheck, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GithubIssue } from "@/services/github.service";

type Props = {
  issue: Pick<GithubIssue, "estado">;
  className?: string;
};

export function IssueStatusIcon({ issue, className }: Props) {
  const aberta = issue.estado === "open";

  return (
    <span
      title={aberta ? "Aberta" : "Fechada"}
      className={cn("inline-flex shrink-0", className)}
    >
      {aberta ? (
        <CircleDot className="size-4 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <CircleCheck className="size-4 text-purple-600 dark:text-purple-300" />
      )}
      <span className="sr-only">{aberta ? "Aberta" : "Fechada"}</span>
    </span>
  );
}
