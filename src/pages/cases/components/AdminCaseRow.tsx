import { Pencil, Star, Trash2 } from "lucide-react";
import { fileUrl } from "@/services/api";
import type { CaseBackend } from "@/services/cases.service";
import { ViewPublicButton } from "@/components/shared/ViewPublicButton";
import { cn } from "@/lib/utils";

interface Props {
  caseItem: CaseBackend;
  onEdit: (item: CaseBackend) => void;
  onDelete: (item: CaseBackend) => void;
}

function fmtDate(d: string | null) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminCaseRow({ caseItem, onEdit, onDelete }: Props) {
  return (
    <div className="rounded-admin border border-brand-blue-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50">
      <div className="flex items-start justify-between gap-4 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 flex-1 gap-4">
          {caseItem.imagemCapa && (
            <img
              src={fileUrl(caseItem.imagemCapa)}
              alt=""
              loading="lazy"
              decoding="async"
              className="hidden size-16 shrink-0 rounded-admin border border-brand-blue-100 object-cover dark:border-admin-border sm:block"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="line-clamp-2 min-w-0 font-heading text-base font-semibold text-brand-950 dark:text-white sm:line-clamp-1">
                {caseItem.nomeProjeto}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-admin border px-2.5 py-0.5 text-xs font-semibold",
                  caseItem.exibirAoPublico
                    ? "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200"
                    : "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300"
                )}
              >
                {caseItem.exibirAoPublico ? "Publicado" : "Rascunho"}
              </span>
              {caseItem.featured && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-admin border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300">
                  <Star className="size-3" />
                  Destaque
                </span>
              )}
            </div>
            <div
              className="prose mb-1.5 line-clamp-2 max-w-none text-sm text-brand-950/80 dark:text-white/90"
              dangerouslySetInnerHTML={{ __html: caseItem.descricao }}
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                {caseItem.cliente || "Sem cliente"}
              </span>
              <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                Criado {fmtDate(caseItem.createdAt)}
              </span>
              {caseItem.updatedAt && (
                <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                  Atualizado {fmtDate(caseItem.updatedAt)}
                </span>
              )}
              {caseItem.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {caseItem.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="rounded-admin border border-brand-blue-200 bg-brand-blue-50 px-2 py-0.5 text-xs font-medium text-brand-blue dark:border-brand-electric/35 dark:bg-brand-electric/10 dark:text-brand-blue-200"
                    >
                      {tag.nome}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(caseItem)}
            aria-label="Editar"
            title="Editar"
            className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
          >
            <ViewPublicButton
              to={`/cases?caso=${caseItem.id}`}
              published={caseItem.exibirAoPublico} />
            <Pencil className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(caseItem)}
            aria-label="Excluir"
            title="Excluir"
            className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-white/90 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
