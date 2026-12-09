import { useEffect, useState } from "react";
import { Loader2, RefreshCw, ShieldCheck, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  getSetupStatus,
  type InfraSetupStatus,
} from "@/services/infra.service";
import { ScriptsInstallModal } from "./ScriptsInstallModal";

type Props = {
  serverId: number;
  usuario: string;
  canManage: boolean;
};

const estilos: Record<string, string> = {
  OK: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  DESATUALIZADO:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  AUSENTE:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200",
};

const rotulos: Record<string, string> = {
  OK: "atualizado",
  DESATUALIZADO: "desatualizado",
  AUSENTE: "ausente",
};

function Etiqueta({ situacao }: { situacao: string }) {
  return (
    <span
      className={cn(
        "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
        estilos[situacao] ?? estilos.AUSENTE
      )}
    >
      {rotulos[situacao] ?? situacao}
    </span>
  );
}

export function ServerScriptsCard({ serverId, usuario, canManage }: Props) {
  const [status, setStatus] = useState<InfraSetupStatus | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [modalAberto, setModalAberto] = useState(false);

  useEffect(() => {
    let active = true;
    getSetupStatus(serverId)
      .then((dados) => {
        if (active) {
          setStatus(dados);
          setErro(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErro(
            toAppErrorDetails(error, "Não foi possível verificar os scripts.")
              .message
          );
        }
      })
      .finally(() => {
        if (active) setCarregando(false);
      });
    return () => {
      active = false;
    };
  }, [serverId, reload]);

  function recarregar() {
    setCarregando(true);
    setErro(null);
    setReload((valor) => valor + 1);
  }

  const pendente =
    status != null &&
    (!status.sudoersOk || status.scripts.some((item) => item.situacao !== "OK"));

  return (
    <section className="mt-5 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
            <Terminal className="size-4 text-brand-blue dark:text-brand-300" />
            Scripts de backup
          </h2>
          <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
            Versão instalada em <code>/usr/local/bin</code> comparada com a que o
            painel traz.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={recarregar}
            disabled={carregando}
            className="inline-flex h-9 items-center gap-1.5 rounded-admin border border-brand-blue-100 px-3 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 disabled:opacity-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            {carregando ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw className="size-3.5" />
            )}
            Verificar
          </button>
          {canManage && (
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-admin bg-brand-blue px-3 text-xs font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              <Terminal className="size-3.5" />
              Instalar/atualizar
            </button>
          )}
        </div>
      </div>

      {erro ? (
        <div className="mt-4 rounded-admin border border-dashed border-brand-blue-200 p-4 text-center dark:border-admin-border">
          <p className="text-sm font-semibold text-brand-950 dark:text-white">
            Não foi possível verificar os scripts
          </p>
          <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
            {erro}
          </p>
          <button
            type="button"
            onClick={recarregar}
            className="mt-3 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
          >
            Tentar novamente
          </button>
        </div>
      ) : !status ? (
        <div className="mt-4 space-y-2" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-9 animate-pulse rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 dark:border-admin-border dark:bg-brand-electric/5"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-4 divide-y divide-brand-blue-100 dark:divide-admin-border">
            {status.scripts.map((script) => (
              <div
                key={script.nome}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[12px] text-brand-950 dark:text-white">
                    {script.nome}
                  </p>
                  <p className="text-[11px] text-brand-950/55 dark:text-white/55">
                    {script.hashInstalado
                      ? `instalado ${script.hashInstalado.slice(0, 12)}`
                      : "não encontrado no servidor"}
                    {" · "}
                    painel {script.hashEmbarcado.slice(0, 12)}
                  </p>
                </div>
                <Etiqueta situacao={script.situacao} />
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-mono text-[12px] text-brand-950 dark:text-white">
                  <ShieldCheck className="size-3.5" />
                  sudoers
                </p>
                <p className="text-[11px] text-brand-950/55 dark:text-white/55">
                  {status.sudoersOk
                    ? `liberado para ${usuario}`
                    : "regra ausente ou sem permissão de execução"}
                </p>
              </div>
              <Etiqueta situacao={status.sudoersOk ? "OK" : "AUSENTE"} />
            </div>
          </div>

          {pendente && (
            <p className="mt-3 rounded-admin border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
              Há script desatualizado ou sudoers ausente. Use{" "}
              <strong>Instalar/atualizar</strong> para alinhar com o painel.
            </p>
          )}

          <p className="mt-3 text-[11px] text-brand-950/50 dark:text-white/50">
            Verificado às{" "}
            {new Date(status.verificadoEm).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </p>
        </>
      )}

      {modalAberto && (
        <ScriptsInstallModal
          serverId={serverId}
          usuario={usuario}
          sudoAdministrativo={status?.sudoAdministrativo ?? false}
          onClose={() => setModalAberto(false)}
          onInstalled={recarregar}
        />
      )}
    </section>
  );
}
