import { Check, ClipboardList, Star, Users } from "lucide-react";
import type { MemberProductivity } from "@/services/productivity.service";
import { formatPoints } from "@/pages/gamification/gamification-utils";

type ProductivitySummaryProps = {
  members: MemberProductivity[];
};

const cardClasses =
  "flex flex-col gap-2 rounded-admin border border-brand-blue-100 bg-white px-3 py-3 shadow-card dark:border-admin-border dark:bg-admin-surface sm:flex-row sm:items-center sm:gap-3 sm:px-4";
const iconClasses =
  "flex size-8 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300 sm:size-9";

export function ProductivitySummary({ members }: ProductivitySummaryProps) {
  const tasksTotal = members.reduce((acc, member) => acc + member.tasksTotal, 0);
  const tasksDone = members.reduce((acc, member) => acc + member.tasksDone, 0);
  const points = members.reduce((acc, member) => acc + member.periodPoints, 0);
  const completionRate =
    tasksTotal === 0 ? 0 : Math.round((tasksDone * 100) / tasksTotal);

  const items = [
    { icon: Users, value: String(members.length), label: "membros" },
    { icon: ClipboardList, value: String(tasksTotal), label: "atribuições" },
    { icon: Check, value: `${completionRate}%`, label: "concluídas" },
    { icon: Star, value: formatPoints(points), label: "pontos no ciclo" },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className={cardClasses}>
          <span className={iconClasses}>
            <item.icon className="size-4" />
          </span>
          <div>
            <p className="font-heading text-lg font-bold text-brand-950 dark:text-white sm:text-xl">
              {item.value}
            </p>
            <p className="text-[11px] font-medium text-brand-950/80 dark:text-white/90 sm:text-xs">
              {item.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
