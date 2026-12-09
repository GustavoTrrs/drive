import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Boxes,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Fingerprint,
  FolderKanban,
  HardDrive,
  History,
  KeyRound,
  ListChecks,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AccessDenied } from "@/pages/auth/components/AccessDenied";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  collectInfraInventory,
  confirmInfraHostKey,
  deleteInfraServer,
  deleteServerDatabase,
  getInfraServer,
  getServerDatabases,
  infraEnvironments,
  infraServerStatuses,
  testInfraServer,
  type InfraConnectionTest,
  type InfraServer,
  type ServerDatabase,
} from "@/services/infra.service";
import { DatabaseFormModal } from "./components/DatabaseFormModal";
import { InfraSetupGuide } from "./components/InfraSetupGuide";
import { ServerHealthCard } from "./components/ServerHealthCard";
import { ServerScriptsCard } from "./components/ServerScriptsCard";
import { DatabaseRunsModal } from "./components/DatabaseRunsModal";

function fmtDateTime(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtBytes(value: number | null) {
  if (value == null) return "—";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 * 1024 * 1024) {
    return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function InfoItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-950/50 dark:text-white/50">
        {label}
      </dt>
      <dd className="mt-0.5 break-all text-sm text-brand-950 dark:text-white">
        {value || "—"}
      </dd>
    </div>
  );
}

export default function AdminInfraServerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canView = hasPermission("SERVERS_VIEW");
  const canManage = hasPermission("SERVERS_MANAGE");
  const canViewDumps = hasPermission("DUMPS_VIEW");
  const canManageDumps = hasPermission("DUMPS_MANAGE");

  const [server, setServer] = useState<InfraServer | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reload, setReload] = useState(0);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<InfraConnectionTest | null>(null);
  const [pendingFingerprint, setPendingFingerprint] = useState<string | null>(
    null
  );
  const [confirming, setConfirming] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [databases, setDatabases] = useState<ServerDatabase[]>([]);
  const [databasesLoading, setDatabasesLoading] = useState(true);
  const [databasesError, setDatabasesError] = useState(false);
  const [databasesReload, setDatabasesReload] = useState(0);
  const [databaseModal, setDatabaseModal] = useState<{
    database: ServerDatabase | null;
  } | null>(null);
  const [runsDatabase, setRunsDatabase] = useState<ServerDatabase | null>(null);
  const [deleteDatabaseTarget, setDeleteDatabaseTarget] =
    useState<ServerDatabase | null>(null);
  const [deletingDatabase, setDeletingDatabase] = useState(false);

  useEffect(() => {
    if (!id || !canView) return;
    let active = true;

    getInfraServer(Number(id))
      .then((data) => {
        if (!active) return;
        setServer(data);
        setNotFound(false);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, canView, reload]);

  useEffect(() => {
    if (!id || !canViewDumps) return;
    let active = true;

    getServerDatabases(Number(id))
      .then((data) => {
        if (!active) return;
        setDatabases(data);
        setDatabasesError(false);
      })
      .catch(() => {
        if (active) setDatabasesError(true);
      })
      .finally(() => {
        if (active) setDatabasesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, canViewDumps, databasesReload]);

  const counts = useMemo(
    () => ({
      projetos: server?.inventario?.projetos.length ?? 0,
      containers: server?.inventario?.containers.length ?? 0,
      servicos: server?.inventario?.servicos.length ?? 0,
    }),
    [server]
  );

  if (!canView) {
    return <AccessDenied />;
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="h-10 w-64 animate-pulse rounded-admin bg-brand-blue-50 dark:bg-brand-electric/10" />
        <div className="mt-6 h-40 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface" />
      </div>
    );
  }

  if (notFound || !server) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-brand-950 dark:text-white">
          Servidor não encontrado
        </h1>
        <Link
          to="/admin/infra/servidores"
          className="mt-6 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
        >
          <ArrowLeft className="size-4" />
          Voltar para servidores
        </Link>
      </div>
    );
  }

  async function handleTest() {
    if (!server) return;
    setPendingFingerprint(null);
    setTesting(true);
    try {
      const result = await testInfraServer(server.id);
      setTestResult(result);
      if (result.ok) {
        if (!result.hostKeyConhecido) {
          toast.success(
            "Fingerprint obtido. Confirme o host para concluir a conexão."
          );
          setPendingFingerprint(result.hostKeyFingerprint);
        } else {
          toast.success(
            `Conexão ok em ${result.latenciaMs} ms${
              result.sistemaOperacional
                ? ` · ${result.sistemaOperacional}`
                : ""
            }.`
          );
        }
      } else {
        toast.error(result.mensagem || "Não foi possível conectar.");
      }
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível testar a conexão.").message
      );
    } finally {
      setTesting(false);
    }
  }

  async function handleConfirmHostKey() {
    if (!server || !pendingFingerprint) return;
    setConfirming(true);
    try {
      await confirmInfraHostKey(server.id, pendingFingerprint);
      toast.success("Fingerprint confirmado. O host está fixado.");
      setPendingFingerprint(null);
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível confirmar o fingerprint.")
          .message
      );
    } finally {
      setConfirming(false);
    }
  }

  async function handleCollect() {
    if (!server) return;
    setCollecting(true);
    try {
      await collectInfraInventory(server.id);
      toast.success("Inventário atualizado.");
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível coletar o inventário.")
          .message
      );
    } finally {
      setCollecting(false);
    }
  }

  async function handleDelete() {
    if (!server) return;
    setDeleting(true);
    try {
      await deleteInfraServer(server.id);
      toast.success("Servidor excluído.");
      navigate("/admin/infra/servidores");
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível excluir o servidor.").message
      );
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  async function handleDeleteDatabase() {
    if (!deleteDatabaseTarget) return;
    setDeletingDatabase(true);
    try {
      await deleteServerDatabase(deleteDatabaseTarget.id);
      toast.success("Banco excluído.");
      setDeleteDatabaseTarget(null);
      setDatabasesReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível excluir o banco.").message
      );
      setDeleteDatabaseTarget(null);
    } finally {
      setDeletingDatabase(false);
    }
  }

  async function copyFingerprint(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Fingerprint copiado.");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  }

  const inventory = server.inventario;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to="/admin/infra/servidores"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      >
        <ArrowLeft className="size-4" />
        Voltar para servidores
      </Link>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
              {server.nome}
            </h1>
            <span className="rounded-admin border border-brand-blue-200 bg-brand-blue-50 px-2 py-0.5 text-[10px] font-semibold text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-200">
              {infraEnvironments[server.ambiente]}
            </span>
            <span
              className={cn(
                "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                server.status === "ATIVO"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
                  : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-300"
              )}
            >
              {infraServerStatuses[server.status]}
            </span>
          </div>
          <p className="mt-1.5 font-mono text-sm text-brand-950/65 dark:text-white/65">
            {server.usuario}@{server.host}:{server.porta}
          </p>
          {server.observacoes && (
            <p className="mt-2 max-w-2xl text-sm text-brand-950/70 dark:text-white/70">
              {server.observacoes}
            </p>
          )}
        </div>

        {canManage && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setGuideOpen(true)}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <ListChecks className="size-4" />
              Passo a passo
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleTest()}
              disabled={testing || collecting}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              {testing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Activity className="size-4" />
              )}
              Testar conexão
            </Button>
            <Button
              type="button"
              onClick={() => void handleCollect()}
              disabled={collecting || testing || !server.hostKeyConfirmado}
              title={
                server.hostKeyConfirmado
                  ? "Coletar inventário"
                  : "Confirme o fingerprint do host primeiro"
              }
              className="bg-brand-blue text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {collecting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              Coletar inventário
            </Button>
            <Link
              to={`/admin/infra/servidores/${server.id}/editar`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-admin border border-brand-blue-100 px-4 text-sm font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Pencil className="size-4" />
              Editar
            </Link>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              aria-label="Excluir servidor"
              title="Excluir servidor"
              className="inline-flex size-10 items-center justify-center rounded-admin border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-300 dark:hover:bg-red-500/10"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        )}
      </div>

      {pendingFingerprint && (
        <div className="mt-5 rounded-admin border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/40 dark:bg-amber-500/10">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-300" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-amber-900 dark:text-amber-100">
                Confirme o fingerprint do servidor
              </p>
              <p className="mt-1 text-sm text-amber-800/90 dark:text-amber-100/80">
                Na primeira conexão, confira se o fingerprint abaixo é o mesmo
                exibido pelo provedor ou por{" "}
                <code className="font-mono">ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code>{" "}
                no servidor.
              </p>
              <code className="mt-2 block break-all rounded-admin bg-white/70 px-3 py-2 font-mono text-xs text-amber-950 dark:bg-black/20 dark:text-amber-50">
                {pendingFingerprint}
              </code>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() => void handleConfirmHostKey()}
                  disabled={confirming}
                  className="bg-amber-600 text-white hover:bg-amber-700"
                >
                  {confirming ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  Confiar neste servidor
                </Button>
                <button
                  type="button"
                  onClick={() => setPendingFingerprint(null)}
                  className="rounded-admin px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:text-amber-200 dark:hover:bg-amber-500/10"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
            <Activity className="size-4 text-brand-blue dark:text-brand-300" />
            Último teste
          </h2>
          <div className="mt-3 space-y-1.5 text-sm">
            <p
              className={cn(
                "flex items-center gap-2 font-semibold",
                server.ultimoTesteOk === true
                  ? "text-emerald-600 dark:text-emerald-300"
                  : server.ultimoTesteOk === false
                    ? "text-red-600 dark:text-red-300"
                    : "text-brand-950/60 dark:text-white/60"
              )}
            >
              {server.ultimoTesteOk === true ? (
                <CheckCircle2 className="size-4" />
              ) : server.ultimoTesteOk === false ? (
                <XCircle className="size-4" />
              ) : (
                <Clock className="size-4" />
              )}
              {server.ultimoTesteOk === true
                ? "Conectado"
                : server.ultimoTesteOk === false
                  ? "Falha"
                  : "Não testado"}
              {server.ultimaLatenciaMs
                ? ` · ${server.ultimaLatenciaMs} ms`
                : ""}
            </p>
            <p className="text-xs text-brand-950/60 dark:text-white/60">
              {fmtDateTime(server.ultimoTesteEm)}
            </p>
            {server.ultimoTesteMensagem && (
              <p className="text-xs text-brand-950/75 dark:text-white/75">
                {server.ultimoTesteMensagem}
              </p>
            )}
            {testResult?.sistemaOperacional && (
              <p className="text-xs text-brand-950/60 dark:text-white/60">
                {testResult.sistemaOperacional}
                {testResult.hostname ? ` · ${testResult.hostname}` : ""}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
            <Fingerprint className="size-4 text-brand-blue dark:text-brand-300" />
            Fingerprint do host
          </h2>
          {server.hostKeyFingerprint ? (
            <>
              <code className="mt-3 block break-all rounded-admin bg-brand-blue-50/60 px-3 py-2 font-mono text-[11px] text-brand-950 dark:bg-brand-electric/10 dark:text-white">
                {server.hostKeyFingerprint}
              </code>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 font-semibold",
                    server.hostKeyConfirmado
                      ? "text-emerald-600 dark:text-emerald-300"
                      : "text-amber-600 dark:text-amber-300"
                  )}
                >
                  <ShieldCheck className="size-3.5" />
                  {server.hostKeyConfirmado
                    ? `Confirmado em ${fmtDateTime(server.hostKeyConfirmadoEm)}`
                    : "Aguardando confirmação"}
                </span>
                <button
                  type="button"
                  onClick={() => void copyFingerprint(server.hostKeyFingerprint!)}
                  className="inline-flex items-center gap-1 font-semibold text-brand-blue hover:underline dark:text-brand-300"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  Copiar
                </button>
              </div>
            </>
          ) : (
            <p className="mt-3 text-sm text-brand-950/60 dark:text-white/60">
              Ainda não confirmado. Teste a conexão para ver o fingerprint.
            </p>
          )}
        </div>

        <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
            <KeyRound className="size-4 text-brand-blue dark:text-brand-300" />
            Chave SSH
          </h2>
          <p className="mt-3 break-all font-mono text-[11px] text-brand-950/70 dark:text-white/70">
            {server.chaveFingerprint || "Sem chave cadastrada"}
          </p>
          <p className="mt-2 text-xs text-brand-950/60 dark:text-white/60">
            A chave privada fica criptografada e nunca é exibida pela API.
          </p>
          <p className="mt-2 text-xs text-brand-950/60 dark:text-white/60">
            Usuário dedicado:{" "}
            <code className="font-mono text-brand-950 dark:text-white">
              {server.usuario}
            </code>
          </p>
        </div>
      </div>

      <ServerHealthCard
        serverId={server.id}
        ativo={server.status === "ATIVO"}
      />

      <div className="mt-5 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              <Server className="size-4 text-brand-blue dark:text-brand-300" />
              Inventário
            </h2>
            <p className="mt-0.5 text-xs text-brand-950/60 dark:text-white/60">
              {inventory
                ? `Coletado em ${fmtDateTime(server.inventarioEm)}`
                : "Nenhum inventário coletado ainda."}
            </p>
          </div>
          {inventory && (
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue-50 px-2.5 py-1 font-semibold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
                <FolderKanban className="size-3.5" />
                {counts.projetos} projeto{counts.projetos === 1 ? "" : "s"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue-50 px-2.5 py-1 font-semibold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
                <Boxes className="size-3.5" />
                {counts.containers} container{counts.containers === 1 ? "" : "s"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue-50 px-2.5 py-1 font-semibold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
                <Terminal className="size-3.5" />
                {counts.servicos} serviço{counts.servicos === 1 ? "" : "s"}
              </span>
            </div>
          )}
        </div>

        {!server.hostKeyConfirmado && (
          <p className="mt-4 flex items-start gap-2 rounded-admin border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Confirme o fingerprint do host para liberar a coleta do inventário.
          </p>
        )}

        {!inventory ? (
          <div className="mt-4 rounded-admin border border-dashed border-brand-blue-100 p-8 text-center dark:border-admin-border">
            <p className="text-sm font-medium text-brand-950/70 dark:text-white/70">
              Nenhum dado coletado.
            </p>
            {canManage && server.hostKeyConfirmado && (
              <Button
                type="button"
                onClick={() => void handleCollect()}
                disabled={collecting}
                className="mt-4 bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                {collecting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                Coletar agora
              </Button>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            <dl className="grid grid-cols-2 gap-3 rounded-admin bg-brand-blue-50/50 p-3 dark:bg-brand-electric/5 sm:grid-cols-4">
              <InfoItem label="Hostname" value={inventory.hostname} />
              <InfoItem
                label="Sistema"
                value={inventory.sistemaOperacional}
              />
              <InfoItem label="Kernel" value={inventory.kernel} />
              <InfoItem
                label="Coletado em"
                value={fmtDateTime(server.inventarioEm)}
              />
            </dl>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-brand-950 dark:text-white">
                  <FolderKanban className="size-4 text-brand-blue dark:text-brand-300" />
                  Projetos detectados
                </h3>
                {inventory.projetos.length === 0 ? (
                  <p className="mt-3 text-xs text-brand-950/60 dark:text-white/60">
                    Nenhum projeto encontrado nos diretórios padrão.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {inventory.projetos.map((projeto) => (
                      <li
                        key={projeto.caminho}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-admin bg-brand-blue-50/40 px-2.5 py-2 dark:bg-brand-electric/5"
                      >
                        <code className="break-all text-[11px] text-brand-950 dark:text-white">
                          {projeto.caminho}
                        </code>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-brand-blue dark:bg-admin-surface dark:text-brand-200">
                          {projeto.tipo}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-brand-950 dark:text-white">
                  <Boxes className="size-4 text-brand-blue dark:text-brand-300" />
                  Containers Docker
                </h3>
                {inventory.containers.length === 0 ? (
                  <p className="mt-3 text-xs text-brand-950/60 dark:text-white/60">
                    Nenhum container em execução.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {inventory.containers.map((container) => (
                      <li
                        key={container.nome}
                        className="rounded-admin bg-brand-blue-50/40 px-2.5 py-2 dark:bg-brand-electric/5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-brand-950 dark:text-white">
                            {container.nome}
                          </span>
                          {container.imagem
                            .toLowerCase()
                            .includes("postgres") && (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200">
                              PostgreSQL
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 break-all font-mono text-[10px] text-brand-950/60 dark:text-white/60">
                          {container.imagem}
                        </p>
                        {container.status && (
                          <p className="mt-0.5 text-[10px] text-brand-950/50 dark:text-white/50">
                            {container.status}
                          </p>
                        )}
                        {((container.redes?.length ?? 0) > 0 ||
                          (container.volumes?.length ?? 0) > 0) && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {(container.redes ?? []).map((rede) => (
                              <span
                                key={`rede-${rede}`}
                                className="rounded-full border border-brand-blue-100 bg-white/70 px-1.5 py-0.5 font-mono text-[9px] text-brand-blue dark:border-brand-electric/25 dark:bg-brand-navy/60 dark:text-brand-200"
                              >
                                {rede}
                              </span>
                            ))}
                            {(container.volumes ?? []).map((volume) => (
                              <span
                                key={`vol-${volume}`}
                                className="rounded-full border border-brand-blue-100 bg-white/70 px-1.5 py-0.5 font-mono text-[9px] text-brand-950/60 dark:border-admin-border dark:bg-white/5 dark:text-white/60"
                              >
                                {volume}
                              </span>
                            ))}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {(inventory.volumes ?? []).filter(
                  (volume) => !/^[a-f0-9]{64}$/.test(volume.nome)
                ).length > 0 && (
                  <div className="mt-3 border-t border-brand-blue-100 pt-2.5 dark:border-admin-border">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                      Volumes no host
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {(inventory.volumes ?? [])
                        .filter(
                          (volume) => !/^[a-f0-9]{64}$/.test(volume.nome)
                        )
                        .map((volume) => (
                        <span
                          key={volume.nome}
                          title={volume.driver}
                          className="rounded-full border border-brand-blue-100 bg-white/70 px-1.5 py-0.5 font-mono text-[9px] text-brand-950/60 dark:border-admin-border dark:bg-white/5 dark:text-white/60"
                        >
                          {volume.nome}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-brand-950 dark:text-white">
                <Terminal className="size-4 text-brand-blue dark:text-brand-300" />
                Serviços systemd em execução
              </h3>
              {inventory.servicos.length === 0 ? (
                <p className="mt-3 text-xs text-brand-950/60 dark:text-white/60">
                  Nenhum serviço retornado.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {inventory.servicos.map((servico) => (
                    <div
                      key={servico.nome}
                      className="flex flex-wrap items-baseline justify-between gap-x-2 rounded-admin bg-brand-blue-50/40 px-2.5 py-1.5 dark:bg-brand-electric/5"
                    >
                      <span className="font-mono text-[11px] font-semibold text-brand-950 dark:text-white">
                        {servico.nome}
                      </span>
                      {servico.descricao && (
                        <span className="text-[10px] text-brand-950/55 dark:text-white/55">
                          {servico.descricao}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <ServerScriptsCard
        serverId={server.id}
        usuario={server.usuario}
        canManage={canManage}
      />

      {canViewDumps && (
        <section className="mt-5 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
                <Database className="size-4 text-brand-blue dark:text-brand-300" />
                Bancos e backups
              </h2>
              <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
                Bancos PostgreSQL deste servidor e histórico de dumps.
              </p>
            </div>
            {canManageDumps && (
              <Button
                type="button"
                onClick={() => setDatabaseModal({ database: null })}
                className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                <Plus className="size-4" />
                Cadastrar banco
              </Button>
            )}
          </div>

          {databasesLoading ? (
            <div className="mt-4 space-y-2" aria-busy="true">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 dark:border-admin-border dark:bg-brand-electric/5"
                />
              ))}
            </div>
          ) : databasesError ? (
            <div className="mt-4 rounded-admin border border-brand-blue-100 p-6 text-center dark:border-admin-border">
              <p className="text-sm font-semibold text-brand-950 dark:text-white">
                Não foi possível carregar os bancos.
              </p>
              <Button
                type="button"
                onClick={() => setDatabasesReload((token) => token + 1)}
                className="mt-3 bg-brand-blue text-white hover:bg-brand-blue-deep"
              >
                Tentar novamente
              </Button>
            </div>
          ) : databases.length === 0 ? (
            <div className="mt-4 rounded-admin border border-dashed border-brand-blue-200 p-8 text-center dark:border-admin-border">
              <Database className="mx-auto size-8 text-brand-blue/70 dark:text-brand-300" />
              <p className="mt-3 text-sm font-semibold text-brand-950 dark:text-white">
                Nenhum banco cadastrado
              </p>
              <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
                Cadastre o banco para executar o primeiro backup manual.
              </p>
              {canManageDumps && (
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
                >
                  <ListChecks className="size-3.5" />
                  Ver passo a passo do servidor
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              {databases.map((database) => (
                <article
                  key={database.id}
                  className="rounded-admin border border-brand-blue-100 p-3.5 dark:border-admin-border"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-heading text-sm font-semibold text-brand-950 dark:text-white">
                          {database.nome}
                        </p>
                        {database.projectNome && (
                          <span className="rounded-admin bg-brand-blue-50 px-2 py-0.5 text-[10px] font-semibold text-brand-blue dark:bg-brand-electric/10 dark:text-brand-300">
                            {database.projectNome}
                          </span>
                        )}
                        <span
                          className={cn(
                            "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                            database.ativo
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
                              : "border-brand-blue-100 bg-brand-blue-50/60 text-brand-950/60 dark:border-admin-border dark:bg-white/5 dark:text-white/60"
                          )}
                        >
                          {database.ativo ? "Ativo" : "Inativo"}
                        </span>
                      </div>

                      <p className="mt-1 break-all font-mono text-[11px] text-brand-950/65 dark:text-white/65">
                        {database.modo === "CONTAINER"
                          ? `docker · ${database.containerName} / ${database.dbName}`
                          : `${database.dbUser}@${database.dbHost}:${database.dbPort}/${database.dbName}`}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] text-brand-950/55 dark:text-white/55">
                        <span className="inline-flex items-center gap-1">
                          <HardDrive className="size-3.5" />
                          {database.ultimoDumpOk == null
                            ? "Nunca executado"
                            : fmtBytes(database.ultimoDumpTamanhoBytes)}
                        </span>
                        {database.ultimoDumpEm && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" />
                            {fmtDateTime(database.ultimoDumpEm)}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="size-3.5" />
                          Mantém {database.retentionCount} dumps
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="size-3.5" />
                          {database.scheduleEnabled && database.nextRunAt
                            ? `Semanal · próximo ${fmtDateTime(database.nextRunAt)}`
                            : "Sem agendamento"}
                        </span>
                      </div>

                      {database.ultimoDumpOk === false &&
                        database.ultimoDumpMensagem && (
                          <p className="mt-1 text-[11px] text-red-600 dark:text-red-300">
                            {database.ultimoDumpMensagem}
                          </p>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setRunsDatabase(database)}
                        className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                      >
                        <History className="size-4" />
                        Backups
                      </Button>
                      {canManageDumps && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setDatabaseModal({ database })
                            }
                            aria-label="Editar banco"
                            title="Editar banco"
                            className="inline-flex size-9 items-center justify-center rounded-admin border border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteDatabaseTarget(database)}
                            aria-label="Excluir banco"
                            title="Excluir banco"
                            className="inline-flex size-9 items-center justify-center rounded-admin border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-300 dark:hover:bg-red-500/10"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="mt-5 rounded-admin border border-brand-blue-100 bg-white p-4 text-xs leading-5 text-brand-950/70 shadow-card dark:border-admin-border dark:bg-admin-surface dark:text-white/70">
        <p className="flex items-center gap-2 font-semibold text-brand-950 dark:text-white">
          <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-300" />
          Boas práticas
        </p>
        <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
          <li>Use o usuário dedicado <code>{server.usuario}</code>, sem root.</li>
          <li>Mantenha a chave sem passphrase e guardada apenas no painel.</li>
          <li>Confirme o fingerprint na primeira conexão e revise se ele mudar.</li>
          <li>O inventário é somente leitura e não acessa o conteúdo de <code>.env</code>.</li>
        </ul>
      </div>

      {canManage && (
        <ConfirmModal
          isOpen={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          onConfirm={() => void handleDelete()}
          title="Excluir servidor"
          message={`Tem certeza que deseja excluir "${server.nome}"? O acesso e o inventário salvos serão removidos.`}
        />
      )}

      {guideOpen && (
        <InfraSetupGuide
          server={server}
          onClose={() => setGuideOpen(false)}
        />
      )}

      {databaseModal && (
        <DatabaseFormModal
          serverId={server.id}
          database={databaseModal.database}
          onClose={() => setDatabaseModal(null)}
          onSaved={() => setDatabasesReload((token) => token + 1)}
        />
      )}

      {runsDatabase && (
        <DatabaseRunsModal
          database={runsDatabase}
          canManage={canManageDumps}
          onClose={() => setRunsDatabase(null)}
          onChanged={() => setDatabasesReload((token) => token + 1)}
        />
      )}

      {deleteDatabaseTarget && (
        <ConfirmModal
          isOpen
          onClose={() => setDeleteDatabaseTarget(null)}
          onConfirm={() => void handleDeleteDatabase()}
          title="Excluir banco"
          message={`Tem certeza que deseja excluir "${deleteDatabaseTarget.nome}"? O histórico e os arquivos de dump serão removidos.`}
        />
      )}

      {deletingDatabase && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-brand-950 px-4 py-2 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-brand-950">
          <Loader2 className="mr-1.5 inline size-3.5 animate-spin" />
          Excluindo banco...
        </div>
      )}

      {deleting && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-brand-950 px-4 py-2 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-brand-950">
          <Loader2 className="mr-1.5 inline size-3.5 animate-spin" />
          Excluindo...
        </div>
      )}
    </div>
  );
}
