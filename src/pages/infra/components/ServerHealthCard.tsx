import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Cpu,
  HardDrive,
  Loader2,
  MemoryStick,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  getServerMetrics,
  type ServerMetrics,
} from "@/services/infra.service";

const REFRESH_MS = 30_000;

type Props = {
  serverId: number;
  ativo: boolean;
};

function fmtBytes(bytes: number | null | undefined): string {
  if (bytes == null || Number.isNaN(bytes) || bytes <= 0) {
    return "—";
  }
  if (bytes < 1000) {
    return `${bytes} B`;
  }
  const unidades = ["KB", "MB", "GB", "TB"];
  let valor = bytes / 1000;
  let indice = 0;
  while (valor >= 1000 && indice < unidades.length - 1) {
    valor /= 1000;
    indice += 1;
  }
  return `${valor.toLocaleString("pt-BR", {
    maximumFractionDigits: valor >= 10 ? 0 : 1,
  })} ${unidades[indice]}`;
}

function fmtPercentual(valor: number): string {
  if (!Number.isFinite(valor)) return "—";
  return `${Math.round(valor)}%`;
}

function fmtCarga(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtUptime(segundos: number): string {
  if (!segundos || segundos <= 0) return "—";
  const dias = Math.floor(segundos / 86400);
  if (dias >= 60) {
    const meses = Math.floor(dias / 30);
    return `${meses} ${meses === 1 ? "mês" : "meses"}`;
  }
  if (dias >= 1) return `${dias} ${dias === 1 ? "dia" : "dias"}`;
  const horas = Math.floor(segundos / 3600);
  if (horas >= 1) return `${horas} h`;
  return `${Math.max(1, Math.floor(segundos / 60))} min`;
}

function corBarra(percentual: number): string {
  if (percentual >= 85) return "bg-red-500";
  if (percentual >= 70) return "bg-amber-500";
  return "bg-brand-blue dark:bg-brand-violet";
}

function corTexto(percentual: number): string {
  if (percentual >= 85) return "text-red-600 dark:text-red-300";
  if (percentual >= 70) return "text-amber-600 dark:text-amber-300";
  return "text-brand-950 dark:text-white";
}

function Medidor({
  icone: Icone,
  rotulo,
  valor,
  percentual,
  detalhe,
}: {
  icone: typeof Cpu;
  rotulo: string;
  valor: string;
  percentual: number;
  detalhe: string;
}) {
  const seguro = Math.min(100, Math.max(0, percentual));
  return (
    <div className="rounded-admin border border-brand-blue-100 bg-white p-3 dark:border-admin-border dark:bg-admin-surface">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand-950/55 dark:text-white/55">
        <Icone className="size-3.5" />
        {rotulo}
      </p>
      <p className={cn("mt-1 font-heading text-lg font-bold", corTexto(percentual))}>
        {valor}
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-950/10 dark:bg-white/10">
        <div
          className={cn("h-full rounded-full transition-all", corBarra(percentual))}
          style={{ width: `${seguro}%` }}
        />
      </div>
      <p className="mt-1 truncate text-[11px] text-brand-950/55 dark:text-white/55">
        {detalhe}
      </p>
    </div>
  );
}

export function ServerHealthCard({ serverId, ativo }: Props) {
  const [metrics, setMetrics] = useState<ServerMetrics | null>(null);
  const [carregando, setCarregando] = useState(ativo);
  const [erro, setErro] = useState<string | null>(null);
  const emAndamento = useRef(false);

  const buscar = useCallback(() => {
    if (emAndamento.current || !ativo) {
      return Promise.resolve();
    }
    emAndamento.current = true;
    return getServerMetrics(serverId)
      .then((dados) => {
        setMetrics(dados);
        setErro(null);
      })
      .catch((error: unknown) => {
        setErro(
          toAppErrorDetails(error, "Não foi possível ler as métricas do servidor.")
            .message
        );
      })
      .finally(() => {
        emAndamento.current = false;
        setCarregando(false);
      });
  }, [serverId, ativo]);

  useEffect(() => {
    if (!ativo) return;
    buscar();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        buscar();
      }
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [ativo, buscar]);

  const atualizar = () => {
    setCarregando(true);
    buscar();
  };

  const memoria = metrics?.memoria;
  const discoPrincipal = metrics?.discos?.[0];
  const cpu = metrics?.cpu;
  const docker = metrics?.docker;

  const percentualRam =
    memoria && memoria.totalBytes > 0
      ? (memoria.usadoBytes / memoria.totalBytes) * 100
      : 0;
  const percentualDisco = discoPrincipal?.percentual ?? 0;
  const percentualCpu = cpu?.usoPercentual ?? 0;
  const percentualCarga =
    cpu && cpu.nucleos > 0 ? (cpu.carga1 / cpu.nucleos) * 100 : 0;

  return (
    <section className="mt-5 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
            <Activity className="size-4 text-brand-blue dark:text-brand-300" />
            Saúde do servidor
          </h2>
          <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
            Leitura somente leitura, direto do servidor. Atualiza a cada 30 s.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {metrics && (
            <span className="text-[11px] text-brand-950/55 dark:text-white/55">
              {new Date(metrics.coletadoEm).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </span>
          )}
          <button
            type="button"
            onClick={atualizar}
            disabled={carregando || !ativo}
            className="inline-flex h-9 items-center gap-1.5 rounded-admin border border-brand-blue-100 px-3 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 disabled:opacity-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            {carregando ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw className="size-3.5" />
            )}
            Atualizar
          </button>
        </div>
      </div>

      {!ativo ? (
        <p className="mt-4 text-xs text-brand-950/60 dark:text-white/60">
          Servidor inativo: as métricas não são coletadas.
        </p>
      ) : !metrics && carregando ? (
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 dark:border-admin-border dark:bg-brand-electric/5"
            />
          ))}
        </div>
      ) : !metrics ? (
        <div className="mt-4 rounded-admin border border-dashed border-brand-blue-200 p-5 text-center dark:border-admin-border">
          <TriangleAlert className="mx-auto size-6 text-amber-500" />
          <p className="mt-2 text-sm font-semibold text-brand-950 dark:text-white">
            Não foi possível ler as métricas agora
          </p>
          <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
            {erro ?? "Verifique a conexão SSH com o servidor."}
          </p>
          <button
            type="button"
            onClick={atualizar}
            className="mt-3 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          {erro && (
            <p className="mt-3 rounded-admin border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
              Não foi possível atualizar agora: {erro}
            </p>
          )}

          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Medidor
              icone={MemoryStick}
              rotulo="RAM"
              valor={`${fmtPercentual(percentualRam)}`}
              percentual={percentualRam}
              detalhe={`${fmtBytes(memoria?.usadoBytes)} de ${fmtBytes(
                memoria?.totalBytes
              )}`}
            />
            <Medidor
              icone={HardDrive}
              rotulo="Disco"
              valor={fmtPercentual(percentualDisco)}
              percentual={percentualDisco}
              detalhe={
                discoPrincipal
                  ? `${fmtBytes(discoPrincipal.usadoBytes)} de ${fmtBytes(
                      discoPrincipal.totalBytes
                    )} (${discoPrincipal.ponto})`
                  : "Sem dados"
              }
            />
            <Medidor
              icone={Cpu}
              rotulo="CPU"
              valor={fmtPercentual(percentualCpu)}
              percentual={percentualCpu}
              detalhe={`${cpu?.nucleos ?? 0} núcleos · iowait ${fmtPercentual(
                cpu?.iowaitPercentual ?? 0
              )}`}
            />
            <Medidor
              icone={Activity}
              rotulo="Carga"
              valor={fmtCarga(cpu?.carga1 ?? 0)}
              percentual={percentualCarga}
              detalhe={`5m ${fmtCarga(cpu?.carga5 ?? 0)} · 15m ${fmtCarga(
                cpu?.carga15 ?? 0
              )}`}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-brand-950/60 dark:text-white/60">
            <span>
              No ar há {fmtUptime(metrics.uptimeSegundos)}
            </span>
            <span>{docker?.containersEmExecucao ?? 0} containers</span>
            {memoria && memoria.swapTotalBytes > 0 && (
              <span
                className={cn(
                  memoria.swapUsadoBytes > 0 &&
                    "text-amber-600 dark:text-amber-300"
                )}
              >
                Swap {fmtBytes(memoria.swapUsadoBytes)} de{" "}
                {fmtBytes(memoria.swapTotalBytes)}
              </span>
            )}
            {metrics.discos.slice(1).map((disco) => (
              <span key={disco.ponto}>
                {disco.ponto} {disco.percentual}%
              </span>
            ))}
            {docker?.discoDisponivel ? (
              <span>
                Docker: imagens {fmtBytes(docker.imagensBytes)} · volumes{" "}
                {fmtBytes(docker.volumesBytes)}
              </span>
            ) : (
              <span title="O script d3tec-docker-inventory ainda não informa o uso de disco do Docker">
                Docker: uso de disco não disponível
              </span>
            )}
          </div>
        </>
      )}
    </section>
  );
}
