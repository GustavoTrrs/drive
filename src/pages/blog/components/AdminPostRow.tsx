import { Pencil, Trash2 } from "lucide-react";
import { fileUrl } from "@/services/api";
import type { PostBackend } from "@/services/posts.service";
import { cn } from "@/lib/utils";
import { ViewPublicButton } from "@/components/shared/ViewPublicButton";  

interface Props {
  post: PostBackend;
  onEdit: (post: PostBackend) => void;
  onDelete: (post: PostBackend) => void;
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

export function AdminPostRow({ post, onEdit, onDelete }: Props) {
  return (
    <div className="rounded-admin border border-brand-blue-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50">
      <div className="flex items-start justify-between gap-4 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 flex-1 gap-4">
          {post.imagemCapa && (
            <img
              src={fileUrl(post.imagemCapa)}
              alt=""
              loading="lazy"
              decoding="async"
              className="hidden size-16 shrink-0 rounded-admin border border-brand-blue-100 object-cover dark:border-admin-border sm:block"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="line-clamp-2 min-w-0 font-heading text-base font-semibold text-brand-950 dark:text-white sm:line-clamp-1">
                {post.titulo}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-admin border px-2.5 py-0.5 text-xs font-semibold",
                  post.exibirAoPublico
                    ? "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200"
                    : "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300"
                )}
              >
                {post.exibirAoPublico ? "Publicado" : "Rascunho"}
              </span>
            </div>
            <div
              className="prose mb-1.5 line-clamp-2 max-w-none text-sm text-brand-950/80 dark:text-white/90"
              dangerouslySetInnerHTML={{ __html: post.descricao }}
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                {post.autor}
              </span>
              <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                {post.categoria?.nome || "Sem categoria"}
              </span>
              <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                Criado {fmtDate(post.createdAt)}
              </span>
              {post.updatedAt && (
                <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                  Atualizado {fmtDate(post.updatedAt)}
                </span>
              )}
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {post.tags.map((tag) => (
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
            onClick={() => onEdit(post)}
            aria-label="Editar"
            title="Editar"
            className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
          >
            <ViewPublicButton
            to={`/blog/${post.slug}`}
            published={post.exibirAoPublico && Boolean(post.slug)} />
            <Pencil className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(post)}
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
