import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  Loader2,
  Play,
  RefreshCw,
  Timer,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  downloadDump,
  getDatabaseRuns,
  getDumpRun,
  startDatabaseDump,
  type DbDumpRun,
  type DbDumpStatus,
  type ServerDatabase,
} from "@/services/infra.service";

const statusBadge: Record<DbDumpStatus, string> = {
  EM_ANDAMENTO:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  SUCESSO:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  FALHA:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300",
};

const statusLabel: Record<DbDumpStatus, string> = {
  EM_ANDAMENTO: "Em andamento",
  SUCESSO: "Concluído",
  FALHA: "Falhou",
};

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

function fmtDuration(value: number | null) {
  if (value == null) return "—";
  if (value < 1000) return `${value} ms`;
  const seconds = Math.round(value / 1000);
  if (seconds < 60) return `${seconds} s`;
  return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
}

type Props = {
  database: ServerDatabase;
  canManage: boolean;
  onClose: () => void;
  onChanged: () => void;
};

export function DatabaseRunsModal({
  database,
  canManage,
  onClose,
  onChanged,
}: Props) {
  const [runs, setRuns] = useState<DbDumpRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [starting, setStarting] = useState(false);
  const [activeRunId, setActiveRunId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getDatabaseRuns(database.id)
      .then((data) => {
        if (!active) return;
        setRuns(data);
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
  }, [database.id, reload]);

  const hasRunning = useMemo(
    () => runs.some((run) => run.status === "EM_ANDAMENTO"),
    [runs]
  );

  async function waitForRun(runId: number) {
    const limit = Date.now() + 30 * 60 * 1000;
    while (Date.now() < limit) {
      await new Promise((resolve) => window.setTimeout(resolve, 2500));
      const updated = await getDumpRun(runId);
      setRuns((current) =>
        current.map((run) => (run.id === updated.id ? updated : run))
      );
      if (updated.status !== "EM_ANDAMENTO") {
        setActiveRunId(null);
        setStarting(false);
        setReload((token) => token + 1);
        onChanged();
        if (updated.status === "SUCESSO") {
          toast.success(
            `Dump concluído: ${fmtBytes(updated.sizeBytes)} em ${fmtDuration(
              updated.durationMs
            )}.`
          );
        } else {
          toast.error(updated.errorMessage || "O dump falhou.");
        }
        return;
      }
    }
    setActiveRunId(null);
    setStarting(false);
    toast.warning("O dump ainda está em andamento. Atualize o histórico em instantes.");
  }

  async function runNow() {
    setStarting(true);
    try {
      const run = await startDatabaseDump(database.id);
      setActiveRunId(run.id);
      setRuns((current) => [run, ...current]);
      toast.success("Dump iniciado. Acompanhando o andamento...");
      await waitForRun(run.id);
    } catch (error: unknown) {
      setStarting(false);
      toast.error(
        toAppErrorDetails(error, "Não foi possível iniciar o dump.").message
      );
    }
  }

  async function handleDownload(run: DbDumpRun) {
    setDownloadingId(run.id);
    try {
      await downloadDump(run.id, run.fileName);
      toast.success("Download iniciado.");
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível baixar o dump.").message
      );
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Histórico de backups"
      width="3xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-4 py-3 dark:border-admin-border dark:bg-brand-electric/5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
              <Database className="size-4 text-brand-blue dark:text-brand-300" />
              {database.nome}
            </p>
            <p className="mt-0.5 break-all font-mono text-[11px] text-brand-950/65 dark:text-white/65">
              {database.modo === "CONTAINER"
                ? `docker · ${database.containerName} / ${database.dbName}`
                : `${database.dbUser}@${database.dbHost}:${database.dbPort}/${database.dbName}`}
            </p>
            <p className="mt-1 text-[11px] text-brand-950/55 dark:text-white/55">
              Mantém os últimos {database.retentionCount} dumps.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setLoading(true);
                setReload((token) => token + 1);
              }}
              disabled={loading}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
              Atualizar
            </Button>
            {canManage && (
              <Button
                type="button"
                onClick={() => void runNow()}
                disabled={starting || hasRunning}
                className="bg-brand-blue text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                {starting || activeRunId ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Play className="size-4" />
                )}
                {starting || activeRunId ? "Executando..." : "Executar agora"}
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center dark:border-admin-border dark:bg-admin-surface">
            <p className="font-semibold text-brand-950 dark:text-white">
              Não foi possível carregar o histórico.
            </p>
            <Button
              type="button"
              onClick={() => setReload((token) => token + 1)}
              className="mt-4 bg-brand-blue text-white hover:bg-brand-blue-deep"
            >
              Tentar novamente
            </Button>
          </div>
        ) : runs.length === 0 ? (
          <div className="rounded-admin border border-dashed border-brand-blue-200 p-8 text-center dark:border-admin-border">
            <HardDrive className="mx-auto size-8 text-brand-blue/70 dark:text-brand-300" />
            <p className="mt-3 font-semibold text-brand-950 dark:text-white">
              Nenhum dump executado
            </p>
            <p className="mt-1 text-sm text-brand-950/65 dark:text-white/65">
              Use “Executar agora” para gerar o primeiro backup.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {runs.map((run) => (
              <article
                key={run.id}
                className="rounded-admin border border-brand-blue-100 bg-white p-3.5 shadow-card dark:border-admin-border dark:bg-admin-surface"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                          statusBadge[run.status]
                        )}
                      >
                        {run.status === "EM_ANDAMENTO" ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : run.status === "SUCESSO" ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <XCircle className="size-3" />
                        )}
                        {statusLabel[run.status]}
                      </span>
                      <span className="text-xs text-brand-950/70 dark:text-white/70">
                        {fmtDateTime(run.startedAt)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-brand-950/45 dark:text-white/45">
                        {run.triggeredBy === "MANUAL" ? "Manual" : "Agendado"}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-brand-950/60 dark:text-white/60">
                      <span className="inline-flex items-center gap-1">
                        <HardDrive className="size-3.5" />
                        {fmtBytes(run.sizeBytes)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Timer className="size-3.5" />
                        {fmtDuration(run.durationMs)}
                      </span>
                      {run.checksumSha256 && (
                        <span
                          className="font-mono"
                          title={run.checksumSha256}
                        >
                          SHA-256 {run.checksumSha256.slice(0, 12)}…
                        </span>
                      )}
                    </div>

                    {run.status === "FALHA" && run.errorMessage && (
                      <p className="mt-1.5 text-xs text-red-600 dark:text-red-300">
                        {run.errorMessage}
                      </p>
                    )}
                  </div>

                  {run.status === "SUCESSO" && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void handleDownload(run)}
                      disabled={downloadingId === run.id}
                      className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                    >
                      {downloadingId === run.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Download className="size-4" />
                      )}
                      Baixar
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            Fechar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
