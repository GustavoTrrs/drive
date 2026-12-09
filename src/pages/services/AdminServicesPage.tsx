import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Plus, Search, Trash2, Wrench } from "lucide-react";
import { getAllServices, deleteService } from "@/services/services.service";
import type { ServiceBackend } from "@/services/services.service";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Input } from "@/components/ui/input";
import { getIcon } from "@/utils/icons";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

function fmtDate(value: string | null) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

export default function AdminServicesPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceBackend[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ServiceBackend | null>(null);

  useEffect(() => {
    let active = true;
    getAllServices(page, 10)
      .then((data) => {
        if (!active) return;
        setServices(data.content);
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
    await deleteService(deleteTarget.id);
    toast.success("Serviço excluído com sucesso!");
    setDeleteTarget(null);
    setLoading(true);
    setReloadToken((token) => token + 1);
  }

  function changePage(nextPage: number) {
    if (nextPage === page) return;
    setLoading(true);
    setPage(nextPage);
  }

  const filtered = services.filter(
    (service) =>
      !search ||
      service.nome.toLowerCase().includes(search.toLowerCase()) ||
      service.descricaoCurta.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Serviços
          </h1>
          <p className="mt-2 text-base leading-7 text-brand-950/80 dark:text-white/90">
            Gerencie os serviços e soluções apresentados pela D3TEC.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/services/new")}
          className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
        >
          <Plus className="size-4" />
          Novo serviço
        </button>
      </div>

      <div className="mb-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/80 dark:text-white/90" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome ou descrição..."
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
                className="h-24 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <Wrench className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Nenhum serviço encontrado
            </p>
            <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
              {search
                ? "Tente outro termo de busca."
                : "Crie o primeiro serviço para exibir no site."}
            </p>
          </div>
        ) : (
          filtered.map((service) => {
            const IconComponent = service.icone
              ? getIcon(service.icone)
              : null;

            return (
              <div
                key={service.id}
                className="rounded-admin border border-brand-blue-100 bg-white px-4 py-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50 sm:px-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                      {IconComponent ? (
                        <IconComponent className="size-5" />
                      ) : (
                        <Wrench className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="line-clamp-2 min-w-0 font-heading text-base font-semibold text-brand-950 dark:text-white sm:line-clamp-1">
                          {service.nome}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-brand-950/80 dark:text-white/90">
                        {service.descricaoCurta}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                          Criado {fmtDate(service.createdAt)}
                        </span>
                        {service.ctaTexto && (
                          <span className="text-xs font-medium text-brand-blue dark:text-brand-300">
                            CTA: {service.ctaTexto}
                          </span>
                        )}
                        {service.ctaLink && (
                          <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                            {service.ctaLink}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/admin/services/${service.id}/edit`)
                      }
                      aria-label="Editar"
                      title="Editar"
                      className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(service)}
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
          })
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
        title="Excluir serviço"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome}"?`}
      />
    </div>
  );
}
