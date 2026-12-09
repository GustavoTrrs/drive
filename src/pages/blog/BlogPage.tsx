import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { BlogPostCard } from "@/pages/blog/components/BlogPostCard";
import { FeaturedPostCard } from "@/pages/blog/components/FeaturedPostCard";
import { CTASection } from "@/pages/home/components/CTASection";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ConstellationGrid } from "@/components/effects/ConstellationGrid";
import { EdgeRing } from "@/components/effects/EdgeRing";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { usePublishedPosts } from "@/hooks/usePosts";
import { http } from "@/services/api";
import { cn } from "@/lib/utils";
import { Seo } from "@/components/seo/Seo";
import { breadcrumbJsonLd, pageTitle } from "@/lib/seo";

type Filter = { id: number; nome: string };

export default function BlogPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [categoriaId, setCategoriaId] = useState<number | undefined>();
  const [tagIds, setTagIds] = useState<number[]>([]);
  const [categorias, setCategorias] = useState<Filter[]>([]);
  const [tags, setTags] = useState<Filter[]>([]);

  const { data, isLoading } = usePublishedPosts(
    page,
    9,
    search || undefined,
    categoriaId,
    tagIds.length ? tagIds : undefined
  );
  const posts = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const hasFilters = Boolean(search) || Boolean(categoriaId) || tagIds.length > 0;
  const featured =
    page === 0 && !hasFilters && posts.length > 0 ? posts[0] : null;
  const listPosts = featured ? posts.slice(1) : posts;
  const isEmpty = !isLoading && posts.length === 0;

  useEffect(() => {
    http
      .get<Filter[]>("/categorias")
      .then((response) => setCategorias(response.data))
      .catch(() => {});
    http
      .get<Filter[]>("/tags")
      .then((response) => setTags(response.data))
      .catch(() => {});
  }, []);

  function toggleTag(id: number) {
    setTagIds((previous) =>
      previous.includes(id)
        ? previous.filter((tagId) => tagId !== id)
        : [...previous, id]
    );
    setPage(0);
  }

  function clearFilters() {
    setSearch("");
    setCategoriaId(undefined);
    setTagIds([]);
    setPage(0);
  }

  return (
    <div className="min-h-screen bg-white dark:bg-brand-navy">
      <Seo
        title={pageTitle("Blog")}
        description="Artigos sobre tecnologia, desenvolvimento de software, design e gestão de projetos."
        jsonLd={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      <section className="relative isolate overflow-hidden border-b border-brand-blue-100/70 bg-white px-6 py-24 text-center dark:border-white/10 dark:bg-brand-navy md:py-32">
        <ConstellationGrid density={0.8} />

        <EdgeRing
          side="right"
          offset="0"
          size="18rem"
          thickness="40px"
          float
          className="top-20 hidden lg:block dark:border-brand-electric dark:border-r-transparent"
        />
        <EdgeRing
          side="left"
          offset="0"
          size="14rem"
          thickness="32px"
          float
          className="bottom-8 hidden lg:block dark:border-brand-magenta dark:border-l-transparent"
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
          <span className="mb-6 inline-block rounded-full border border-brand-blue-200 bg-brand-blue-50 px-4 py-1.5 text-sm font-bold uppercase tracking-widest text-brand-blue dark:border-brand-magenta/40 dark:bg-brand-magenta/10 dark:text-brand-300">
            Blog
          </span>

          <h1 className="font-heading text-5xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-6xl">
            Publicações
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-text-muted dark:text-white sm:text-xl">
            Artigos, novidades e conhecimento da D3TEC para impulsionar seu
            negócio.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-10 pt-12">
        <div className="rounded-3xl border border-brand-blue-100 bg-white p-6 shadow-card dark:border-brand-violet/30 dark:bg-white/[0.04]">
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[220px] flex-1">
              <label
                htmlFor="blog-search"
                className="mb-2 block text-sm font-semibold uppercase tracking-widest text-brand-blue dark:text-brand-300"
              >
                Buscar
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-blue dark:text-brand-300" />
                <input
                  id="blog-search"
                  type="text"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(0);
                  }}
                  placeholder="Buscar por título ou descrição..."
                  className="h-12 w-full rounded-xl border border-border-soft bg-white pl-10 pr-3 text-base text-brand-950 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 dark:border-white/10 dark:bg-brand-navy dark:text-white dark:placeholder:text-white/40 dark:focus:border-brand-electric dark:focus:ring-brand-electric/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="blog-category"
                className="mb-2 block text-sm font-semibold uppercase tracking-widest text-brand-blue dark:text-brand-300"
              >
                Categoria
              </label>
              <select
                id="blog-category"
                value={categoriaId ?? ""}
                onChange={(event) => {
                  setCategoriaId(
                    event.target.value ? Number(event.target.value) : undefined
                  );
                  setPage(0);
                }}
                className="h-12 min-w-[180px] rounded-xl border border-border-soft bg-white px-3 text-base text-brand-950 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 dark:border-white/10 dark:bg-brand-navy dark:text-white dark:focus:border-brand-electric dark:focus:ring-brand-electric/20"
              >
                <option value="">Todas</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex h-12 items-center gap-1.5 rounded-md border border-border-soft px-4 text-base font-medium text-text-muted transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 hover:text-brand-blue dark:border-white/10 dark:text-white/90 dark:hover:border-brand-electric/40 dark:hover:bg-brand-electric/10 dark:hover:text-brand-200"
              >
                <X className="size-3.5" />
                Limpar filtros
              </button>
            )}
          </div>

          {tags.length > 0 && (
            <div className="mt-5">
              <span className="mb-2 block text-sm font-semibold uppercase tracking-widest text-brand-blue dark:text-brand-300">
                Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => {
                  const active = tagIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                        active
                          ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
                          : "border-border-soft bg-white text-text-muted hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-white/10 dark:bg-brand-navy dark:text-white/90 dark:hover:border-brand-electric/40 dark:hover:bg-brand-electric/10"
                      )}
                    >
                      {tag.nome}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20">
        {isLoading ? (
          <p className="py-16 text-center text-base text-text-muted dark:text-white">
            Carregando publicações...
          </p>
        ) : isEmpty ? (
          <div className="rounded-2xl border border-brand-blue-100 bg-brand-blue-50/50 px-6 py-16 text-center dark:border-brand-violet/30 dark:bg-white/[0.03]">
            <p className="text-base text-text-muted dark:text-white">
              {hasFilters
                ? "Nenhum post encontrado com esses filtros."
                : "Ainda não há posts publicados."}
            </p>
          </div>
        ) : (
          <>
            {featured && (
              <Reveal>
                <FeaturedPostCard post={featured} />
              </Reveal>
            )}

            {listPosts.length > 0 && (
              <>
                <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
                  <SectionHeading
                    editorial
                    editorialBackdrop="hex"
                    align="left"
                    eyebrow="Continue explorando"
                    title={
                      featured ? "Mais publicações" : "Últimas publicações"
                    }
                    className="mb-0"
                  />
                  <span className="mb-1 text-base text-text-muted dark:text-white/90">
                    {listPosts.length} artigos
                  </span>
                </div>

                <Stagger
                  key={`${page}-${search}-${categoriaId ?? "all"}-${tagIds.join(",")}`}
                  className="mt-6 flex flex-col gap-6"
                >
                  {listPosts.map((post) => (
                    <StaggerItem key={post.id}>
                      <BlogPostCard post={post} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </>
            )}

            {totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setPage(index)}
                    aria-label={`Página ${index + 1}`}
                    aria-current={page === index ? "page" : undefined}
                    className={cn(
                      "flex size-11 items-center justify-center rounded-md border text-base font-semibold transition-colors",
                      page === index
                        ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
                        : "border-border-soft bg-white text-brand-950/70 hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/10"
                    )}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <CTASection />
    </div>
  );
}
