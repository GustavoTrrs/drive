import { CircleDot, X } from "lucide-react";

type Props = {
  filtrado?: boolean;
  onLimpar?: () => void;
};

export function IssuesEmptyState({ filtrado = false, onLimpar }: Props) {
  return (
    <div className="rounded-admin border border-dashed border-brand-blue-200 p-10 text-center dark:border-admin-border">
      <CircleDot className="mx-auto size-8 text-brand-blue/70 dark:text-brand-300" />
      <p className="mt-3 text-sm font-semibold text-brand-950 dark:text-white">
        {filtrado ? "Nenhuma issue encontrada" : "Nenhuma issue sincronizada"}
      </p>
      <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
        {filtrado
          ? "Ajuste os filtros ou limpe tudo para ver a lista completa."
          : "Cadastre o repositório no projeto e clique em Sincronizar agora."}
      </p>
      {filtrado && onLimpar && (
        <button
          type="button"
          onClick={onLimpar}
          className="mt-4 inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 px-3 py-1.5 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
        >
          <X className="size-3" />
          Limpar filtros
        </button>
      )}
    </div>
  );
}
