import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AdminCaseRow } from "@/pages/cases/components/AdminCaseRow";
import { Input } from "@/components/ui/input";
import { deleteCase } from "@/services/cases.service";
import type { CaseBackend } from "@/services/cases.service";
import { getAllCases } from "@/services/cases.service";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { toast } from "sonner";
import { Plus, Search, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminCasesPage() {
  const navigate = useNavigate();
  const [cases, setCases] = useState<CaseBackend[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CaseBackend | null>(null);

  useEffect(() => {
    let active = true;
    getAllCases(page, 10)
      .then((data) => {
        if (!active) return;
        setCases(data.content);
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

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteCase(deleteTarget.id);
    toast.success("Case excluído com sucesso!");
    setDeleteTarget(null);
    setLoading(true);
    setReloadToken((token) => token + 1);
  }

  function changePage(nextPage: number) {
    if (nextPage === page) return;
    setLoading(true);
    setPage(nextPage);
  }

  const filtered = cases.filter(
    (item) =>
      !search ||
      item.nomeProjeto.toLowerCase().includes(search.toLowerCase()) ||
      (item.cliente &&
        item.cliente.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Cases de sucesso
          </h1>
          <p className="mt-2 text-base leading-7 text-brand-950/80 dark:text-white/90">
            Gerencie os projetos, clientes e resultados publicados no site.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/cases/new")}
          className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
        >
          <Plus className="size-4" />
          Novo case
        </button>
      </div>

      <div className="mb-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/80 dark:text-white/90" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome ou cliente..."
            className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
        </div>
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
        ) : filtered.length === 0 ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <Star className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Nenhum case encontrado
            </p>
            <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
              {search
                ? "Tente outro termo de busca."
                : "Crie o primeiro case para exibir no site."}
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <AdminCaseRow
              key={item.id}
              caseItem={item}
              onEdit={(target) =>
                navigate(`/admin/cases/${target.id}/edit`)
              }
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

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Excluir case"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nomeProjeto}"?`}
      />
    </div>
  );
}
