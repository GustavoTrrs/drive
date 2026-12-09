import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  Boxes,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AccessDenied } from "@/pages/auth/components/AccessDenied";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  deleteInfraServer,
  getInfraServers,
  infraEnvironments,
  infraServerStatuses,
  testInfraServer,
  type InfraEnvironment,
  type InfraServer,
  type InfraServerStatus,
} from "@/services/infra.service";

const environmentBadge: Record<InfraEnvironment, string> = {
  PRODUCAO:
    "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-200",
  HOMOLOGACAO:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  DESENVOLVIMENTO:
    "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-300",
};

const statusBadge: Record<InfraServerStatus, string> = {
  ATIVO:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  INATIVO:
    "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-300",
};

function fmtDateTime(value: string | null) {
  if (!value) return "Nunca";
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Server;
  label: string;
  value: number | string;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-admin",
          tone
        )}
      >
        <Icon className="size-4" />
      </span>
      <span>
        <span className="block text-xl font-bold leading-none text-brand-950 dark:text-white">
          {value}
        </span>
        <span className="mt-1 block text-xs font-medium text-brand-950/60 dark:text-white/60">
          {label}
        </span>
      </span>
    </div>
  );
}

export default function AdminInfraServersPage() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canView = hasPermission("SERVERS_VIEW");
  const canManage = hasPermission("SERVERS_MANAGE");

  const [servers, setServers] = useState<InfraServer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [busca, setBusca] = useState("");
  const [testingId, setTestingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InfraServer | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!canView) return;
    let active = true;

    getInfraServers()
      .then((data) => {
        if (!active) return;
        setServers(data);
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
  }, [canView, reload]);

  const filtered = useMemo(() => {
    const term = busca.trim().toLowerCase();
    if (!term) return servers;
    return servers.filter((server) =>
      `${server.nome} ${server.host} ${server.usuario} ${
        server.observacoes ?? ""
      }`
        .toLowerCase()
        .includes(term)
    );
  }, [servers, busca]);

  const counters = useMemo(
    () => ({
      total: servers.length,
      ativos: servers.filter((item) => item.status === "ATIVO").length,
      confirmados: servers.filter((item) => item.hostKeyConfirmado).length,
      comInventario: servers.filter((item) => item.inventarioEm).length,
    }),
    [servers]
  );

  if (!canView) {
    return <AccessDenied />;
  }

  async function handleTest(server: InfraServer) {
    setTestingId(server.id);
    try {
      const result = await testInfraServer(server.id);
      if (!result.ok) {
        toast.error(result.mensagem || "Não foi possível conectar.");
      } else if (!result.hostKeyConhecido) {
        toast.warning(
          "Conexão validada. Abra o servidor para confirmar o fingerprint."
        );
      } else {
        toast.success(
          `Conexão ok em ${result.latenciaMs} ms${
            result.sistemaOperacional
              ? ` · ${result.sistemaOperacional}`
              : ""
          }.`
        );
      }
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível testar a conexão.").message
      );
    } finally {
      setTestingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteInfraServer(deleteTarget.id);
      toast.success("Servidor excluído.");
      setDeleteTarget(null);
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível excluir o servidor.").message
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Servidores
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            Acessos SSH da D3TEC, inventário de projetos e, em breve, os dumps
            dos bancos de dados.
          </p>
        </div>
        {canManage && (
          <Button
            type="button"
            onClick={() => navigate("/admin/infra/servidores/novo")}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta sm:shrink-0"
          >
            <Plus className="size-4" />
            Novo servidor
          </Button>
        )}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Server}
          label="Servidores"
          value={counters.total}
          tone="bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300"
        />
        <StatCard
          icon={Activity}
          label="Ativos"
          value={counters.ativos}
          tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
        />
        <StatCard
          icon={ShieldCheck}
          label="Hosts confirmados"
          value={counters.confirmados}
          tone="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300"
        />
        <StatCard
          icon={FolderKanban}
          label="Com inventário"
          value={counters.comInventario}
          tone="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300"
        />
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar servidor, host ou usuário"
            className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setReload((token) => token + 1)}
          disabled={loading}
          className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          Atualizar
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
          <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Não foi possível carregar os servidores
          </p>
          <button
            type="button"
            onClick={() => setReload((token) => token + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
          >
            <RefreshCw className="size-4" />
            Tentar novamente
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-10 text-center dark:border-admin-border dark:bg-admin-surface/60">
          <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
            <Server className="size-6" />
          </span>
          <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            {servers.length === 0
              ? "Nenhum servidor cadastrado"
              : "Nenhum servidor encontrado"}
          </p>
          <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
            {servers.length === 0
              ? "Cadastre o primeiro acesso SSH para testar a conexão e ver os projetos."
              : "Tente outro termo de busca."}
          </p>
          {canManage && servers.length === 0 && (
            <Button
              type="button"
              onClick={() => navigate("/admin/infra/servidores/novo")}
              className="mt-5 bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              <Plus className="size-4" />
              Novo servidor
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((server) => {
            const projetos = server.inventario?.projetos.length ?? 0;
            const containers = server.inventario?.containers.length ?? 0;
            return (
              <article
                key={server.id}
                className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                        <Server className="size-4" />
                      </span>
                      <Link
                        to={`/admin/infra/servidores/${server.id}`}
                        className="font-heading text-base font-semibold text-brand-950 hover:text-brand-blue dark:text-white dark:hover:text-brand-300"
                      >
                        {server.nome}
                      </Link>
                      <span
                        className={cn(
                          "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                          environmentBadge[server.ambiente]
                        )}
                      >
                        {infraEnvironments[server.ambiente]}
                      </span>
                      <span
                        className={cn(
                          "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                          statusBadge[server.status]
                        )}
                      >
                        {infraServerStatuses[server.status]}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-brand-950/65 dark:text-white/65">
                      <span className="font-mono">
                        {server.usuario}@{server.host}:{server.porta}
                      </span>
                      {server.ultimoTesteEm
                        ? ` · último teste ${fmtDateTime(server.ultimoTesteEm)}`
                        : " · ainda não testado"}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-semibold",
                          server.ultimoTesteOk === true
                            ? "text-emerald-600 dark:text-emerald-300"
                            : server.ultimoTesteOk === false
                              ? "text-red-600 dark:text-red-300"
                              : "text-brand-950/55 dark:text-white/55"
                        )}
                      >
                        {server.ultimoTesteOk === true ? (
                          <CheckCircle2 className="size-3.5" />
                        ) : server.ultimoTesteOk === false ? (
                          <XCircle className="size-3.5" />
                        ) : (
                          <Clock className="size-3.5" />
                        )}
                        {server.ultimoTesteOk === true
                          ? `Conectado${
                              server.ultimaLatenciaMs
                                ? ` · ${server.ultimaLatenciaMs} ms`
                                : ""
                            }`
                          : server.ultimoTesteOk === false
                            ? "Falha no teste"
                            : "Não testado"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-brand-950/60 dark:text-white/60">
                        <ShieldCheck className="size-3.5" />
                        {server.hostKeyConfirmado
                          ? "Host confirmado"
                          : "Host não confirmado"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-brand-950/60 dark:text-white/60">
                        <FolderKanban className="size-3.5" />
                        {projetos} projeto{projetos === 1 ? "" : "s"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-brand-950/60 dark:text-white/60">
                        <Boxes className="size-3.5" />
                        {containers} container{containers === 1 ? "" : "s"}
                      </span>
                    </div>

                    {server.ultimoTesteOk === false &&
                      server.ultimoTesteMensagem && (
                        <p className="mt-1.5 text-xs text-red-600 dark:text-red-300">
                          {server.ultimoTesteMensagem}
                        </p>
                      )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1">
                    <Link
                      to={`/admin/infra/servidores/${server.id}`}
                      className="rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                    >
                      Abrir
                    </Link>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleTest(server)}
                          disabled={testingId === server.id}
                          className="inline-flex items-center gap-1 rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 disabled:opacity-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                        >
                          {testingId === server.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Activity className="size-3.5" />
                          )}
                          Testar
                        </button>
                        <Link
                          to={`/admin/infra/servidores/${server.id}/editar`}
                          className="inline-flex items-center gap-1 rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-950/70 hover:bg-brand-blue-50 dark:text-white/70 dark:hover:bg-admin-surface-hover"
                        >
                          <Pencil className="size-3.5" />
                          Editar
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(server)}
                          aria-label={`Excluir ${server.nome}`}
                          title="Excluir servidor"
                          className="rounded-admin px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title="Excluir servidor"
        message={`Tem certeza que deseja excluir "${
          deleteTarget?.nome ?? ""
        }"? O acesso e o inventário salvos serão removidos.`}
      />

      {deleting && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-brand-950 px-4 py-2 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-brand-950">
          <Loader2 className="mr-1.5 inline size-3.5 animate-spin" />
          Excluindo...
        </div>
      )}
    </div>
  );
}
