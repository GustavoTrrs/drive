import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AdminPostRow } from "@/pages/blog/components/AdminPostRow";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getAllPosts,
  deletePost,
  type PostBackend,
} from "@/services/posts.service";
import { http } from "@/services/api";
import { Pencil, Trash2, Plus, X, Check, Newspaper } from "lucide-react";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type CategoriaType = { id: number; nome: string; slug: string };

export default function AdminBlogPage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<PostBackend[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);

  const [categorias, setCategorias] = useState<CategoriaType[]>([]);
  const [novaCategoria, setNovaCategoria] = useState("");
  const [editandoCat, setEditandoCat] = useState<number | null>(null);
  const [editNomeCat, setEditNomeCat] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<PostBackend | null>(null);

  useEffect(() => {
    let active = true;
    getAllPosts(page, 10)
      .then((data) => {
        if (!active) return;
        setPosts(data.content);
        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        /* offline */
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, reloadToken]);

  useEffect(() => {
    let active = true;
    http
      .get<CategoriaType[]>("/categorias")
      .then((res) => {
        if (active) setCategorias(res.data);
      })
      .catch(() => {
        /* offline */
      });
    return () => {
      active = false;
    };
  }, []);

  const carregarCategorias = useCallback(async () => {
    try {
      const res = await http.get<CategoriaType[]>("/categorias");
      setCategorias(res.data);
    } catch {
      /* offline */
    }
  }, []);

  function changePage(nextPage: number) {
    if (nextPage === page) return;
    setLoading(true);
    setPage(nextPage);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deletePost(deleteTarget.id);
    toast.success("Post excluído com sucesso!");
    setDeleteTarget(null);
    setLoading(true);
    setReloadToken((token) => token + 1);
  }

  async function criarCategoria() {
    if (!novaCategoria.trim()) return;
    await http.post("/admin/categorias", { nome: novaCategoria.trim() });
    setNovaCategoria("");
    await carregarCategorias();
  }

  async function salvarEdicaoCategoria(id: number) {
    if (!editNomeCat.trim()) return;
    await http.put(`/admin/categorias/${id}`, { nome: editNomeCat.trim() });
    setEditandoCat(null);
    await carregarCategorias();
  }

  async function excluirCategoria(id: number) {
    await http.delete(`/admin/categorias/${id}`);
    await carregarCategorias();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Publicações
          </h1>
          <p className="mt-2 text-base leading-7 text-brand-950/80 dark:text-white/90">
            Gerencie os posts do blog e suas categorias.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/blog/new")}
          className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
        >
          <Plus className="size-4" />
          Novo post
        </button>
      </div>

      <div className="min-h-[200px] space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <Newspaper className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Nenhum post encontrado
            </p>
            <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
              Crie o primeiro post para começar a publicar no blog.
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <AdminPostRow
              key={post.id}
              post={post}
              onEdit={(target) => navigate(`/admin/blog/${target.id}/edit`)}
              onDelete={setDeleteTarget}
            />
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => changePage(index)}
              className={cn(
                "flex size-9 items-center justify-center rounded-admin text-sm font-semibold transition-colors",
                page === index
                  ? "bg-brand-blue text-white dark:bg-brand-violet"
                  : "text-brand-700 hover:bg-brand-blue-50 dark:text-white/90 dark:hover:bg-brand-electric/20"
              )}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}

      <div className="mt-10 rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
        <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
          Categorias
        </h2>
        <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
          Organize os posts por assunto.
        </p>

        <div className="mt-4 flex items-center gap-2">
          <Input
            value={novaCategoria}
            onChange={(event) => setNovaCategoria(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && criarCategoria()}
            placeholder="Nova categoria..."
            className="h-10 rounded-admin border-brand-blue-100 bg-white text-sm text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
          <Button
            type="button"
            onClick={criarCategoria}
            aria-label="Adicionar categoria"
            className="h-10 rounded-admin bg-brand-blue px-3 text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            <Plus className="size-4" />
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {categorias.length === 0 && (
            <p className="text-sm text-brand-950/80 dark:text-white/90">
              Nenhuma categoria cadastrada.
            </p>
          )}
          {categorias.map((categoria) => (
            <div
              key={categoria.id}
              className="flex items-center gap-1.5 rounded-admin border border-brand-blue-100 bg-brand-blue-50/60 px-3 py-1.5 text-sm dark:border-brand-electric/30 dark:bg-admin-surface-hover"
            >
              {editandoCat === categoria.id ? (
                <>
                  <Input
                    value={editNomeCat}
                    onChange={(event) => setEditNomeCat(event.target.value)}
                    onKeyDown={(event) =>
                      event.key === "Enter" &&
                      salvarEdicaoCategoria(categoria.id)
                    }
                    className="h-7 w-28 rounded-admin border-brand-blue-200 bg-white text-xs text-brand-950 dark:border-brand-magenta/30 dark:bg-brand-electric/15 dark:text-white"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => salvarEdicaoCategoria(categoria.id)}
                    aria-label="Salvar categoria"
                    className="text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300"
                  >
                    <Check className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditandoCat(null)}
                    aria-label="Cancelar edição"
                    className="text-brand-950/80 transition-colors hover:text-brand-950 dark:text-white/90 dark:hover:text-white"
                  >
                    <X className="size-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <span className="font-medium text-brand-950 dark:text-white">
                    {categoria.nome}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditandoCat(categoria.id);
                      setEditNomeCat(categoria.nome);
                    }}
                    aria-label={`Editar ${categoria.nome}`}
                    className="text-brand-950/80 transition-colors hover:text-brand-blue dark:text-white/90 dark:hover:text-brand-300"
                  >
                    <Pencil className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => excluirCategoria(categoria.id)}
                    aria-label={`Excluir ${categoria.nome}`}
                    className="text-brand-950/80 transition-colors hover:text-red-600 dark:text-white/90 dark:hover:text-red-400"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Excluir post"
        message={`Tem certeza que deseja excluir "${deleteTarget?.titulo}"? Esta ação não pode ser desfeita.`}
      />
    </div>
  );
}
