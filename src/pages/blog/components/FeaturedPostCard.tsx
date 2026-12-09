import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PostCover } from "@/pages/blog/components/PostCover";
import type { PostBackend } from "@/services/posts.service";

export function FeaturedPostCard({ post }: { post: PostBackend }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group block">
      <div className="grid overflow-hidden rounded-3xl border border-brand-blue-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-brand-magenta/50 md:grid-cols-2">
        <PostCover
          src={post.imagemCapa}
          alt={post.titulo}
          title={post.titulo}
          category={post.categoria?.nome}
          className="aspect-video w-full md:aspect-auto md:h-full md:min-h-80"
        />

        <div className="flex flex-col justify-center p-8 md:p-10">
          {post.categoria && (
            <span className="mb-3 w-fit rounded-full border border-brand-blue-200 bg-brand-blue-50 px-3 py-1 text-sm font-semibold uppercase tracking-widest text-brand-blue dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200">
              {post.categoria.nome}
            </span>
          )}

          <h2 className="font-heading text-3xl font-semibold leading-tight tracking-tight text-brand-950 md:text-4xl transition-colors group-hover:text-brand-blue dark:text-white dark:group-hover:text-brand-magenta">
            {post.titulo}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-base text-text-muted dark:text-white/90">
            <span>{post.autor}</span>
            <span>·</span>
            <span>
              {post.dataPublicacao
                ? new Date(post.dataPublicacao).toLocaleDateString("pt-BR")
                : ""}
            </span>
          </div>

          <div
            className="prose prose-base mt-4 line-clamp-3 max-w-none text-base leading-7 text-text-muted dark:prose-invert dark:text-white"
            dangerouslySetInnerHTML={{ __html: post.descricao }}
          />

          {post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="rounded-full border border-brand-blue-200 bg-brand-blue-50 px-2.5 py-1 text-xs font-medium text-brand-blue dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200"
                >
                  {tag.nome}
                </span>
              ))}
            </div>
          )}

          <span className="mt-5 inline-flex items-center gap-1.5 text-base font-semibold text-brand-blue transition-all group-hover:gap-2.5 dark:text-brand-300">
            Ler artigo
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
