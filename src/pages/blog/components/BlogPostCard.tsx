import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PostCover } from "@/pages/blog/components/PostCover";
import type { PostBackend } from "@/services/posts.service";

export function BlogPostCard({ post }: { post: PostBackend }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group block">
      <div className="flex flex-col overflow-hidden rounded-2xl border border-brand-blue-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-magenta/50 md:flex-row">
        <PostCover
          src={post.imagemCapa}
          alt={post.titulo}
          title={post.titulo}
          category={post.categoria?.nome}
          className="aspect-video w-full shrink-0 md:aspect-square md:w-64"
        />

        <div className="flex flex-1 flex-col justify-center p-5 md:p-6">
          {post.categoria && (
            <span className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-blue dark:text-brand-300">
              {post.categoria.nome}
            </span>
          )}

          <h3 className="font-heading text-xl font-semibold leading-snug text-brand-950 transition-colors group-hover:text-brand-blue dark:text-white dark:group-hover:text-brand-magenta md:text-2xl">
            {post.titulo}
          </h3>

          <div
            className="prose prose-base mt-2 line-clamp-2 max-w-none text-base leading-7 text-text-muted dark:prose-invert dark:text-white"
            dangerouslySetInnerHTML={{ __html: post.descricao }}
          />

          <div className="mt-4 flex items-center justify-between gap-3 text-sm text-text-muted dark:text-white/90">
            <div className="flex flex-wrap items-center gap-3">
              <span>{post.autor}</span>
              <span>
                {post.dataPublicacao
                  ? new Date(post.dataPublicacao).toLocaleDateString("pt-BR")
                  : ""}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-blue dark:text-brand-300">
              Ler
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>

          {post.tags.length > 0 && (
            <div className="mt-3 hidden flex-wrap gap-1.5 md:flex">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="rounded-full border border-brand-blue-200 bg-brand-blue-50 px-2 py-0.5 text-xs font-medium text-brand-blue dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200"
                >
                  {tag.nome}
                </span>
              ))}
              {post.tags.length > 3 && (
                <span className="text-xs text-text-muted dark:text-white/70">
                  +{post.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
