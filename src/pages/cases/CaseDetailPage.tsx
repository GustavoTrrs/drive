import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useCaseImages, usePublishedCase } from "@/hooks/useCases";
import { PageLoader } from "@/components/shared/PageLoader";
import { IconTile } from "@/components/shared/IconTile";
import { Modal } from "@/components/shared/Modal";
import { ConstellationGrid } from "@/components/effects/ConstellationGrid";
import { EdgeRing } from "@/components/effects/EdgeRing";
import { Reveal } from "@/components/motion/Reveal";
import { PostCover } from "@/pages/blog/components/PostCover";
import { ArrowLeft, Building2, ExternalLink, MessageSquareQuote } from "lucide-react";
import NotFoundPage from "@/pages/errors/NotFoundPage";
import { Seo } from "@/components/seo/Seo";
import {
  absoluteUrl,
  articleTitle,
  breadcrumbJsonLd,
  stripHtml,
} from "@/lib/seo";
import { fileUrl } from "@/services/api";
import type { CaseImage } from "@/services/cases.service";

export default function CaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: item, isLoading, isError } = usePublishedCase(slug ?? "");
  const { data: images = [] } = useCaseImages(slug ?? "");
  const [lightbox, setLightbox] = useState<CaseImage | null>(null);

  useEffect(() => {
    // Compatibilidade: URLs antigas por ID passam a apontar para o slug.
    if (item?.slug && slug !== item.slug) {
      navigate(`/cases/${item.slug}`, { replace: true });
    }
  }, [item?.slug, slug, navigate]);

  if (!slug) return <NotFoundPage />;
  if (isLoading) return <PageLoader />;
  if (isError || !item) return <NotFoundPage />;

  const description = stripHtml(item.descricao, 160);
  const path = `/cases/${item.slug || item.id}`;
  const image = absoluteUrl(fileUrl(item.imagemCapa));
  const tags = item.tags ?? [];

  return (
    <article className="min-h-screen bg-white dark:bg-brand-navy">
      <Seo
        title={articleTitle(item.nomeProjeto)}
        description={description}
        path={path}
        image={image}
        type="article"
        jsonLd={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Cases de sucesso", path: "/cases" },
          { name: item.nomeProjeto, path },
        ])}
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
            onClick={() => navigate("/cases")}
            className="group mb-8 flex w-fit items-center gap-1.5 text-sm font-medium text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
            >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Voltar
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue-200 bg-brand-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand-blue dark:border-brand-magenta/30 dark:bg-brand-magenta/10 dark:text-brand-200">
            <span className="size-1.5 rounded-full bg-brand-blue dark:bg-brand-magenta" />
            Case de sucesso
          </span>

          <h1 className="mt-4 font-heading text-3xl font-bold leading-tight tracking-tight text-brand-950 dark:text-white md:text-5xl">
            {item.nomeProjeto}
          </h1>

          {item.cliente && (
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-muted dark:text-white/90">
              <span className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-electric">
                  <Building2 className="size-3.5" />
                </span>
                {item.cliente}
              </span>
            </div>
          )}

          {item.siteUrl && (
            <a
              href={item.siteUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-deep"
            >
              <ExternalLink className="size-4" />
              Visitar site
            </a>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <PostCover
          key={item.id}
          src={item.imagemCapa}
          alt={item.nomeProjeto}
          title={item.nomeProjeto}
          category={item.cliente}
          loading="eager"
          fetchPriority="high"
          className="aspect-video w-full rounded-3xl border border-brand-blue-100 shadow-card dark:border-white/10"
        />

        <div
          className="prose prose-lg mt-10 max-w-none dark:prose-invert prose-headings:font-heading prose-headings:text-brand-950 dark:prose-headings:text-white prose-a:text-brand-blue prose-a:no-underline hover:prose-a:underline dark:prose-a:text-brand-300 prose-strong:text-brand-950 dark:prose-strong:text-white prose-blockquote:border-l-brand-blue dark:prose-blockquote:border-l-brand-magenta prose-blockquote:text-text-muted dark:prose-blockquote:text-white/80"
          dangerouslySetInnerHTML={{ __html: item.descricao }}
        />

        {item.depoimento && (
          <Reveal>
            <figure className="mt-12 flex flex-col gap-5 rounded-2xl border border-brand-blue-100 bg-brand-blue-50/50 p-6 shadow-card dark:border-brand-magenta/30 dark:bg-white/[0.03] md:flex-row md:p-8">
              <IconTile size="lg" tone="magenta">
                <MessageSquareQuote className="size-5" />
              </IconTile>

              <div className="flex flex-col gap-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-blue dark:text-brand-300">
                  Depoimento
                </p>
                <blockquote className="font-heading text-lg font-medium italic leading-8 text-brand-950 dark:text-white md:text-xl">
                  “{item.depoimento}”
                </blockquote>
                {item.cliente && (
                  <figcaption className="text-sm font-medium text-text-muted dark:text-white/80">
                    — {item.cliente}
                  </figcaption>
                )}
              </div>
            </figure>
          </Reveal>
        )}

        {images.length > 0 && (
          <section className="mt-12">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-brand-950 dark:text-white">
              Galeria do projeto
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setLightbox(image)}
                  className="group overflow-hidden rounded-2xl border border-brand-blue-100 bg-brand-blue-50/40 text-left shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <img
                    src={fileUrl(image.thumbnailUrl || image.imagemUrl)}
                    alt={image.altText || item.nomeProjeto}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-border-soft pt-8 dark:border-white/10">
            {tags.map((tag) => (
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
            to="/cases"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Ver mais cases
          </Link>

          <div className="flex items-center gap-2 text-xs text-text-muted dark:text-white/60">
            <span className="h-px w-8 bg-brand-blue/20 dark:bg-brand-magenta/30" />
            D3TEC
            <span className="h-px w-8 bg-brand-blue/20 dark:bg-brand-magenta/30" />
          </div>
        </div>
      </div>

      <Modal
        isOpen={!!lightbox}
        onClose={() => setLightbox(null)}
        title={lightbox?.altText || item.nomeProjeto}
        width="4xl"
      >
        {lightbox && (
          <img
            src={fileUrl(lightbox.imagemUrl)}
            alt={lightbox.altText || item.nomeProjeto}
            className="max-h-[75vh] w-full object-contain"
          />
        )}
      </Modal>
    </article>
  );
}