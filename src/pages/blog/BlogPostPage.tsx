import { useParams, useNavigate, Link } from "react-router-dom";
import { usePost } from "@/hooks/usePosts";
import { PageLoader } from "@/components/shared/PageLoader";
import { ConstellationGrid } from "@/components/effects/ConstellationGrid";
import { EdgeRing } from "@/components/effects/EdgeRing";
import { PostCover } from "@/pages/blog/components/PostCover";
import { ArrowLeft, Calendar, User, Clock } from "lucide-react";
import NotFoundPage from "@/pages/errors/NotFoundPage";
import { Seo } from "@/components/seo/Seo";
import {
  absoluteUrl,
  articleJsonLd,
  articleTitle,
  breadcrumbJsonLd,
  stripHtml,
} from "@/lib/seo";
import { fileUrl } from "@/services/api";

function estimateReadTime(html: string) {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: post, isLoading, isError } = usePost(slug ?? "");

  if (isLoading) return <PageLoader />;
  if (isError || !post) return <NotFoundPage />;

  const readTime = estimateReadTime(post.descricao ?? "");
  const description = stripHtml(post.descricao, 160);
  const path = `/blog/${post.slug}`;
  const image = absoluteUrl(fileUrl(post.imagemCapa));

  return (
    <article className="min-h-screen bg-white dark:bg-brand-navy">
      <Seo
        title={articleTitle(post.titulo)}
        description={description}
        path={path}
        image={image}
        type="article"
        jsonLd={[
          articleJsonLd({
            title: post.titulo,
            description,
            path,
            image,
            author: post.autor,
            publishedAt: post.dataPublicacao,
            updatedAt: post.updatedAt,
          }),
          breadcrumbJsonLd([
            { name: "Início", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.titulo, path },
          ]),
        ]}
      />
      <header className="relative isolate overflow-hidden border-b border-brand-blue-100/70 bg-white px-6 pb-14 pt-12 dark:border-white/10 dark:bg-brand-navy">
        <ConstellationGrid density={0.7} />

        <EdgeRing
          side="right"
          offset="0"
          size="14rem"
          thickness="32px"
          float
          className="top-12 hidden lg:block dark:border-brand-electric dark:border-r-transparent"
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <button
            type="button"
            onClick={() => navigate("/blog")}
            className="group mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Voltar
          </button>

          {post.categoria && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand-blue dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200">
              <span className="size-1.5 rounded-full bg-brand-blue dark:bg-brand-magenta" />
              {post.categoria.nome}
            </span>
          )}

          <h1 className="mt-4 font-heading text-3xl font-bold leading-tight tracking-tight text-brand-950 dark:text-white md:text-5xl">
            {post.titulo}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-muted dark:text-white/90">
            <span className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-electric">
                <User className="size-3.5" />
              </span>
              {post.autor}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              {post.dataPublicacao
                ? new Date(post.dataPublicacao).toLocaleDateString("pt-BR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {readTime} min de leitura
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <PostCover
          key={post.id}
          src={post.imagemCapa}
          alt={post.titulo}
          title={post.titulo}
          category={post.categoria?.nome}
          className="aspect-video w-full rounded-3xl border border-brand-blue-100 shadow-card dark:border-white/10"
        />

        <div
          className="prose prose-lg mt-10 max-w-none dark:prose-invert prose-headings:font-heading prose-headings:text-brand-950 dark:prose-headings:text-white prose-a:text-brand-blue prose-a:no-underline hover:prose-a:underline dark:prose-a:text-brand-300 prose-strong:text-brand-950 dark:prose-strong:text-white prose-blockquote:border-l-brand-blue dark:prose-blockquote:border-l-brand-magenta prose-blockquote:text-text-muted dark:prose-blockquote:text-white/80"
          dangerouslySetInnerHTML={{ __html: post.descricao }}
        />

        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-border-soft pt-8 dark:border-white/10">
            {post.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full border border-brand-blue-200 bg-brand-blue-50 px-3 py-1.5 text-xs font-medium text-brand-blue dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200"
              >
                #{tag.nome}
              </span>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border-soft pt-8 dark:border-white/10">
          <Link
            to="/blog"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Ver mais publicações
          </Link>

          <div className="flex items-center gap-2 text-xs text-text-muted dark:text-white/60">
            <span className="h-px w-8 bg-brand-blue/20 dark:bg-brand-magenta/30" />
            D3TEC
            <span className="h-px w-8 bg-brand-blue/20 dark:bg-brand-magenta/30" />
          </div>
        </div>
      </div>
    </article>
  );
}
