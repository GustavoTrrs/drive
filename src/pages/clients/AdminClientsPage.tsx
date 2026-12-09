import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Pencil, Plus, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { getClients, type Client } from "@/services/projects.service";
import { ClientDataRequestModal } from "./components/ClientDataRequestModal";
import { ClientQuickLinks } from "./components/ClientQuickLinks";
import { ClientFormModal } from "./components/ClientFormModal";

export default function AdminClientsPage() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canManage =
    hasPermission("CLIENTS_MANAGE") || hasPermission("PROJECTS_MANAGE");
  const canRequest = canManage || hasPermission("CONTRACTS_MANAGE");
  const canSeeProjects = hasPermission("PROJECTS_VIEW");
  const canSeeFinance = hasPermission("CONTRACTS_VIEW");

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);

  useEffect(() => {
    let active = true;

    getClients()
      .then((data) => {
        if (!active) return;
        setClients(data);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return clients;
    return clients.filter((client) =>
      `${client.nome} ${client.documento ?? ""} ${client.email ?? ""}`
        .toLowerCase()
        .includes(term)
    );
  }, [clients, search]);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(client: Client) {
    setEditing(client);
    setModalOpen(true);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Clientes
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            Cadastro compartilhado entre Comercial, Projetos e Financeiro.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canRequest && (
            <button
              type="button"
              onClick={() => setRequestOpen(true)}
              className="inline-flex w-fit items-center gap-2 rounded-admin border border-brand-blue-100 bg-white px-5 py-3 text-sm font-semibold text-brand-950 shadow-sm transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:hover:border-brand-magenta/50 dark:hover:bg-admin-surface-hover"
            >
              <Send className="size-4" />
              Solicitar dados
            </button>
          )}
          {canManage && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
            >
              <Plus className="size-4" />
              Novo cliente
            </button>
          )}
        </div>
      </div>

      <div className="mb-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome, documento ou e-mail"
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
                className="h-20 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
            <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Não foi possível carregar os clientes
            </p>
            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              className="mt-4 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
            >
              Tentar novamente
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-10 text-center dark:border-admin-border dark:bg-admin-surface/60">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <Building2 className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              {search ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
            </p>
            <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
              {search
                ? "Tente outro termo de busca."
                : "Cadastre o primeiro cliente para vincular projetos e contratos."}
            </p>
            {!search && canManage && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-5 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                <Plus className="size-4" />
                Novo cliente
              </button>
            )}
          </div>
        ) : (
          filtered.map((client) => (
            <article
              key={client.id}
              className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card transition-colors hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                    <Building2 className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/clientes/${client.id}`)}
                        className="truncate font-heading text-base font-semibold text-brand-950 hover:text-brand-blue dark:text-white dark:hover:text-brand-200"
                      >
                        {client.nome}
                      </button>
                      <span
                        className={cn(
                          "shrink-0 rounded-admin border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                          client.ativo
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
                            : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-300"
                        )}
                      >
                        {client.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-brand-950/65 dark:text-white/65">
                      {client.documento && <span>{client.documento}</span>}
                      {client.email && <span>{client.email}</span>}
                      {client.telefone && <span>{client.telefone}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    to={`/admin/clientes/${client.id}`}
                    className="rounded-admin px-3 py-1.5 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                  >
                    Abrir
                  </Link>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => openEdit(client)}
                      aria-label={`Editar ${client.nome}`}
                      className="flex size-8 items-center justify-center rounded-admin text-brand-950/70 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
                    >
                      <Pencil className="size-4" />
                    </button>
                  )}
                </div>
              </div>

              {(canSeeProjects || canSeeFinance) && (
                <div className="mt-3 border-t border-brand-blue-100 pt-3 dark:border-admin-border">
                  <ClientQuickLinks
                    clientId={client.id}
                    projectsCount={client.projectsCount ?? 0}
                    contractsCount={client.activeContractsCount ?? 0}
                    openInstallmentsCount={client.openInstallmentsCount ?? 0}
                    showProjects={canSeeProjects}
                    showFinance={canSeeFinance}
                  />
                </div>
              )}
            </article>
          ))
        )}
      </div>

      {requestOpen && (
        <ClientDataRequestModal
          clients={clients}
          onClose={() => setRequestOpen(false)}
        />
      )}

      <ClientFormModal
        key={editing?.id ?? "new"}
        isOpen={modalOpen}
        client={editing}
        onClose={() => setModalOpen(false)}
        onSaved={(saved) => {
          setClients((current) => {
            const exists = current.some((item) => item.id === saved.id);
            const next = exists
              ? current.map((item) => (item.id === saved.id ? saved : item))
              : [...current, saved];
            return next.sort((a, b) => a.nome.localeCompare(b.nome));
          });
          if (!editing) toast.success("Cliente criado.");
        }}
      />
    </div>
  );
}
