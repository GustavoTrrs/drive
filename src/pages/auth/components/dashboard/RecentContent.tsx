import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText, Pencil, Star } from "lucide-react";
import type { PostBackend } from "@/services/posts.service";
import type { CaseBackend } from "@/services/cases.service";
import { cn } from "@/lib/utils";

type RecentContentProps = {
  posts: PostBackend[];
  cases: CaseBackend[];
  loading: boolean;
};

function fmtDate(value: string | null) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

function StatusBadge({ published }: { published: boolean }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-admin border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        published
          ? "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200"
          : "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300"
      )}
    >
      {published ? "Publicado" : "Rascunho"}
    </span>
  );
}

function SectionShell({
  title,
  description,
  href,
  children,
}: {
  title: string;
  description: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            {title}
          </h2>
          <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
            {description}
          </p>
        </div>
        <Link
          to={href}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-blue hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
        >
          Ver todos
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function RecentContent({ posts, cases, loading }: RecentContentProps) {
  const recentPosts = posts.slice(0, 4);
  const recentCases = cases.slice(0, 4);

  return (
    <div className="min-w-0 space-y-6">
      <SectionShell
        title="Últimos posts"
        description="As publicações mais recentes do blog."
        href="/admin/blog"
      >
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15"
              />
            ))}
          </div>
        ) : recentPosts.length === 0 ? (
          <div className="flex items-center gap-3 rounded-admin border border-dashed border-brand-blue-200 px-4 py-5 dark:border-brand-electric/30">
            <FileText className="size-5 text-brand-blue dark:text-brand-300" />
            <div>
              <p className="text-sm font-medium text-brand-950 dark:text-white">
                Nenhum post publicado ainda.
              </p>
              <Link
                to="/admin/blog/new"
                className="text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
              >
                Criar o primeiro post
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-brand-blue-100 dark:divide-admin-border">
            {recentPosts.map((post) => (
              <Link
                key={post.id}
                to={`/admin/blog/${post.id}/edit`}
                className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                  <Pencil className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-semibold text-brand-950 group-hover:text-brand-blue dark:text-white dark:group-hover:text-brand-200">
                    {post.titulo}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-brand-950/80 dark:text-white/90">
                    {post.categoria?.nome || "Sem categoria"} · {fmtDate(post.createdAt)}
                  </p>
                </div>
                <StatusBadge published={post.exibirAoPublico} />
                <ArrowRight className="size-4 shrink-0 text-brand-blue opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-brand-300" />
              </Link>
            ))}
          </div>
        )}
      </SectionShell>

      <SectionShell
        title="Últimos cases"
        description="Os projetos mais recentes do portfólio."
        href="/admin/cases"
      >
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/15"
              />
            ))}
          </div>
        ) : recentCases.length === 0 ? (
          <div className="flex items-center gap-3 rounded-admin border border-dashed border-brand-blue-200 px-4 py-5 dark:border-brand-electric/30">
            <Star className="size-5 text-brand-700 dark:text-brand-300" />
            <div>
              <p className="text-sm font-medium text-brand-950 dark:text-white">
                Nenhum case cadastrado ainda.
              </p>
              <Link
                to="/admin/cases/new"
                className="text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
              >
                Criar o primeiro case
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-brand-blue-100 dark:divide-admin-border">
            {recentCases.map((item) => (
              <Link
                key={item.id}
                to={`/admin/cases/${item.id}/edit`}
                className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-admin bg-brand-50 text-brand-700 dark:bg-brand-electric/15 dark:text-brand-300">
                  <Star className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-semibold text-brand-950 group-hover:text-brand-blue dark:text-white dark:group-hover:text-brand-200">
                    {item.nomeProjeto}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-brand-950/80 dark:text-white/90">
                    {item.cliente || "Sem cliente"} · {fmtDate(item.createdAt)}
                  </p>
                </div>
                <StatusBadge published={item.exibirAoPublico} />
                <ArrowRight className="size-4 shrink-0 text-brand-blue opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-brand-300" />
              </Link>
            ))}
          </div>
        )}
      </SectionShell>
    </div>
  );
}
