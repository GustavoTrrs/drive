import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { getAllDirectorates } from "@/services/directorates.service";
import type { Directorate } from "@/services/members.service";

type MemberDirectoratesSelectorProps = {
  value: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
};

export function MemberDirectoratesSelector({
  value,
  onChange,
  disabled = false,
}: MemberDirectoratesSelectorProps) {
  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAllDirectorates()
      .then((data) => {
        if (active) setDirectorates(data);
      })
      .catch(() => {
        if (active) setDirectorates([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function toggle(id: number, checked: boolean) {
    onChange(
      checked ? [...new Set([...value, id])] : value.filter((item) => item !== id)
    );
  }

  return (
    <div>
      <p className="text-sm font-semibold text-brand-950 dark:text-white">
        Diretorias
      </p>
      <p className="mt-1 text-xs leading-5 text-brand-950/80 dark:text-white/80">
        O membro pode participar de mais de uma diretoria.
      </p>

      {loading ? (
        <p className="mt-3 text-xs font-medium text-brand-950/80 dark:text-white/70">
          Carregando diretorias...
        </p>
      ) : directorates.length === 0 ? (
        <p className="mt-3 rounded-admin border border-dashed border-brand-blue-200 px-4 py-3 text-xs font-medium text-brand-950/80 dark:border-white/15 dark:text-white/70">
          Nenhuma diretoria cadastrada.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {directorates.map((diretoria) => {
            const checked = value.includes(diretoria.id);
            return (
              <label
                key={diretoria.id}
                className={`flex cursor-pointer items-start gap-3 rounded-admin border px-3 py-3 transition-colors ${
                  checked
                    ? "border-brand-electric/50 bg-brand-blue-50/60 dark:border-brand-electric/40 dark:bg-brand-electric/10"
                    : "border-brand-blue-100 bg-white hover:border-brand-blue-200 dark:border-white/10 dark:bg-admin-surface dark:hover:border-brand-electric/30"
                } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <Checkbox
                  checked={checked}
                  disabled={disabled}
                  onCheckedChange={(state) => toggle(diretoria.id, state === true)}
                  className="mt-0.5"
                />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <Label className="cursor-pointer text-sm font-semibold text-brand-950 dark:text-white">
                      {diretoria.nome}
                    </Label>
                    {!diretoria.ativo && (
                      <span className="border border-brand-200 bg-brand-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-brand-700 dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200">
                        Inativa
                      </span>
                    )}
                  </span>
                  {diretoria.descricao && (
                    <span className="mt-0.5 block text-xs leading-5 text-brand-950/70 dark:text-white/70">
                      {diretoria.descricao}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
