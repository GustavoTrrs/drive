import { fileUrl } from "@/services/api";
import type { MemberProductivity } from "@/services/productivity.service";
import { formatPoints, initials } from "@/pages/gamification/gamification-utils";

type ProductivityTableProps = {
  members: MemberProductivity[];
};

function Avatar({ member }: { member: MemberProductivity }) {
  return member.fotoPerfil ? (
    <img
      src={fileUrl(member.fotoPerfil)}
      alt=""
      className="size-9 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-50 text-xs font-bold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
      {initials(member.nome)}
    </span>
  );
}

export function ProductivityTable({ members }: ProductivityTableProps) {
  return (
    <div className="overflow-x-auto rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-brand-blue-100 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:border-admin-border dark:text-brand-200">
            <th scope="col" className="px-4 py-3">Membro</th>
            <th scope="col" className="px-4 py-3 text-center">A fazer</th>
            <th scope="col" className="px-4 py-3 text-center">Em andamento</th>
            <th scope="col" className="px-4 py-3 text-center">Concluídas</th>
            <th scope="col" className="px-4 py-3">Conclusão</th>
            <th scope="col" className="px-4 py-3 text-right">Pontos no ciclo</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr
              key={member.memberId}
              className="border-b border-brand-blue-100 last:border-b-0 dark:border-admin-border"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar member={member} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-brand-950 dark:text-white">
                      {member.nome}
                    </p>
                    <p className="truncate text-xs text-brand-950/80 dark:text-white/90">
                      {[member.cargo, member.diretorias.join(", ")]
                        .filter(Boolean)
                        .join(" · ") || "Membro da equipe"}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-center font-medium text-brand-950 dark:text-white">
                {member.tasksTodo}
              </td>
              <td className="px-4 py-3 text-center font-medium text-brand-950 dark:text-white">
                {member.tasksInProgress}
              </td>
              <td className="px-4 py-3 text-center font-medium text-brand-950 dark:text-white">
                {member.tasksDone}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div
                    role="progressbar"
                    aria-label={`Conclusão de ${member.nome}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={member.completionRate}
                    className="h-2 w-24 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-white/10"
                  >
                    <div
                      className="h-full rounded-full bg-brand-blue dark:bg-brand-violet"
                      style={{ width: `${member.completionRate}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-brand-950 dark:text-white">
                    {member.completionRate}%
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-right font-heading font-semibold text-brand-950 dark:text-white">
                {formatPoints(member.periodPoints)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
