import { GitBranch } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

/** Selo discreto para quem tem login do GitHub vinculado ao membro. */
export function MemberGithubBadge({ className }: Props) {
  return (
    <span
      title="Tem GitHub vinculado"
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full bg-brand-navy/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand-navy dark:bg-white/10 dark:text-white/80",
        className
      )}
    >
      <GitBranch className="size-2.5" />
      GitHub
    </span>
  );
}
