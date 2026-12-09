import { Check, Star, ShieldAlert } from "lucide-react";
import { fileUrl } from "@/services/api";
import type { MemberAdminBackend } from "@/services/members.service";
import { initials } from "../gamification-utils";

type MemberSelectCardProps = {
  member: MemberAdminBackend;
  selected: boolean;
  onSelect: (member: MemberAdminBackend) => void;
  disabled?: boolean;
  disabledReason?: string;
  points?: number;
};

export function MemberSelectCard({
  member,
  selected,
  onSelect,
  disabled = false,
  disabledReason,
  points,
}: MemberSelectCardProps) {
  return (
    <div
      onClick={() => {
        if (!disabled) onSelect(member);
      }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-admin border transition-all duration-200 ${
        disabled
          ? "cursor-not-allowed border-admin-border/50 bg-admin-surface/40 opacity-60"
          : selected
            ? "cursor-pointer border-brand-violet bg-brand-violet/5 ring-2 ring-brand-violet/30 shadow-md"
            : "cursor-pointer border-admin-border bg-admin-surface hover:-translate-y-0.5 hover:border-brand-violet/60 hover:shadow-card"
      }`}
    >
      {/* Top selection indicator */}
      {selected && (
        <div className="absolute right-3 top-3 z-10 flex size-7 items-center justify-center rounded-full bg-brand-violet text-white shadow-sm">
          <Check className="size-4 stroke-[3]" />
        </div>
      )}

      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          {/* Avatar */}
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full border border-admin-border bg-brand-navy/5 dark:bg-white/5">
            {member.fotoPerfil ? (
              <img
                src={fileUrl(member.fotoPerfil)}
                alt={member.nome}
                className="h-full w-full object-cover object-top"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-brand-navy font-heading text-lg font-bold text-white dark:bg-brand-electric/20 dark:text-brand-200">
                {initials(member.nome)}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="truncate font-heading text-base font-semibold text-admin-text group-hover:text-brand-violet transition-colors">
              {member.nome}
            </h4>
            <p className="truncate text-xs font-medium text-admin-muted">
              {member.cargo || "Membro D3"}
            </p>
            {member.email && (
              <p className="truncate text-[11px] text-admin-muted/80">
                {member.email}
              </p>
            )}
          </div>
        </div>

        {/* Directorates */}
        {member.directorias && member.directorias.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {member.directorias.map((d) => (
              <span
                key={d.id}
                className="rounded border border-admin-border bg-admin-bg/60 px-2 py-0.5 text-[10px] font-medium text-admin-text"
              >
                {d.nome}
              </span>
            ))}
          </div>
        )}

        {disabledReason && disabled && (
          <div className="mt-3 flex items-center gap-1.5 rounded bg-amber-500/10 px-2 py-1 text-[11px] text-amber-600 dark:text-amber-400">
            <ShieldAlert className="size-3.5 shrink-0" />
            <span className="truncate">{disabledReason}</span>
          </div>
        )}
      </div>

      {/* Footer bar */}
      <div className="flex items-center justify-between border-t border-admin-border/60 bg-admin-bg/40 px-4 py-2.5 text-xs">
        <span className="text-admin-muted">
          {disabled ? "Indisponível" : selected ? "Membro Selecionado" : "Clique para selecionar"}
        </span>
        {typeof points === "number" && (
          <span className="flex items-center gap-1 font-semibold text-brand-violet">
            <Star className="size-3.5 fill-current" />
            {points.toFixed(1)} pts
          </span>
        )}
      </div>
    </div>
  );
}
