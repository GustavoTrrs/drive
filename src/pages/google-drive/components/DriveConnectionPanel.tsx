import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Loader2,
  Plug,
  RefreshCw,
  ShieldAlert,
  Unplug,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { useCheckDriveConnection, useDisconnectDrive } from "@/hooks/useGoogleDrive";
import { toAppErrorDetails } from "@/lib/appError";
import { formatDateTime } from "@/lib/date";
import {
  startDriveAuthorization,
  type DriveConnection,
} from "@/services/googleDrive.service";

type Props = {
  connection: DriveConnection;
  canManage: boolean;
};

const primaryButton =
  "gap-2 rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta";

/**
 * Situação da conexão com a conta Google. A conexão é feita uma única vez por
 * quem tem DRIVE_CONNECTION_MANAGE e fica ativa até ser revogada.
 */
export function DriveConnectionPanel({ connection, canManage }: Props) {
  const [redirecting, setRedirecting] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const checkMutation = useCheckDriveConnection();
  const disconnectMutation = useDisconnectDrive();

  async function connect() {
    setRedirecting(true);
    try {
      const { authorizationUrl } = await startDriveAuthorization();
      window.location.assign(authorizationUrl);
    } catch (error: unknown) {
      setRedirecting(false);
      toast.error(
        toAppErrorDetails(error, "Não foi possível iniciar a conexão com o Google.").message
      );
    }
  }

  async function check() {
    try {
      const result = await checkMutation.mutateAsync();
      if (result.connected && !result.lastError) {
        toast.success("Conexão com o Google Drive funcionando.");
      } else {
        toast.error(result.lastError ?? "A conexão com o Google Drive não está ativa.");
      }
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível testar a conexão.").message);
    }
  }

  async function disconnect() {
    try {
      await disconnectMutation.mutateAsync();
      toast.success("Google Drive desconectado.");
      setConfirmDisconnect(false);
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível desconectar.").message);
    }
  }

  // ------------------------------------------------------------ conectado
  if (connection.connected) {
    return (
      <div className="flex flex-col gap-3 rounded-admin border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
          <div className="min-w-0">
            <p className="font-medium text-brand-950 dark:text-white">
              Conectado ao Google Drive
              {connection.accountEmail && (
                <span className="font-normal text-brand-950/70 dark:text-white/70">
                  {" "}· {connection.accountEmail}
                </span>
              )}
            </p>
            {canManage && (
              <p className="mt-0.5 text-xs text-brand-950/60 dark:text-white/60">
                {connection.connectedAt &&
                  `Conectado em ${formatDateTime(connection.connectedAt)}`}
                {connection.connectedByName && ` por ${connection.connectedByName}`}
                {connection.lastCheckedAt &&
                  ` · Última verificação: ${formatDateTime(connection.lastCheckedAt)}`}
              </p>
            )}
            {canManage && connection.lastError && (
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                <AlertTriangle className="size-3.5" />
                {connection.lastError}
              </p>
            )}
          </div>
        </div>

        {canManage && (
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void check()}
              disabled={checkMutation.isPending}
              className="gap-1.5 rounded-admin"
            >
              {checkMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <RefreshCw className="size-3.5" />
              )}
              Testar conexão
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setConfirmDisconnect(true)}
              className="gap-1.5 rounded-admin text-red-600 hover:text-red-700 dark:text-red-400"
            >
              <Unplug className="size-3.5" />
              Desconectar
            </Button>
          </div>
        )}

        <Modal
          isOpen={confirmDisconnect}
          onClose={() => setConfirmDisconnect(false)}
          title="Desconectar o Google Drive"
          width="md"
        >
          <div className="space-y-4 text-sm text-brand-950/85 dark:text-white/85">
            <p>
              O sistema deixa de acessar a conta{" "}
              <strong>{connection.accountEmail ?? "Google"}</strong> e o acesso é
              revogado no Google. Ninguém conseguirá ver ou enviar arquivos até que
              a conta seja conectada de novo.
            </p>
            <p>
              Os arquivos <strong>não são apagados</strong>: continuam no Drive e
              voltam a aparecer ao reconectar a mesma conta.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirmDisconnect(false)}
                disabled={disconnectMutation.isPending}
                className="rounded-admin"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={() => void disconnect()}
                disabled={disconnectMutation.isPending}
                className="rounded-admin bg-red-600 text-white hover:bg-red-700"
              >
                {disconnectMutation.isPending ? "Desconectando..." : "Desconectar"}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  // ------------------------------------------------------------ não conectado
  const revoked = connection.status === "REVOKED";
  const missing = connection.missingConfig ?? [];

  return (
    <div className="rounded-admin border border-brand-blue-100 bg-white p-8 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
      <span
        className={
          revoked
            ? "mx-auto flex size-14 items-center justify-center rounded-admin bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300"
            : "mx-auto flex size-14 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
        }
      >
        {revoked ? <ShieldAlert className="size-7" /> : <Cloud className="size-7" />}
      </span>

      <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
        {revoked
          ? "A conexão com o Google Drive precisa ser renovada"
          : "Google Drive não conectado"}
      </p>
      <p className="mx-auto mt-1 max-w-lg text-sm text-brand-950/70 dark:text-white/70">
        {revoked
          ? "O Google deixou de aceitar o acesso do sistema (autorização revogada ou senha da conta alterada). Os arquivos continuam no Drive."
          : "Conecte a conta Google da EJ uma única vez. Depois disso o sistema permanece conectado e renova o acesso sozinho."}
      </p>

      {canManage && revoked && connection.lastError && (
        <p className="mx-auto mt-2 max-w-lg text-xs text-amber-700 dark:text-amber-300">
          {connection.lastError}
        </p>
      )}

      {canManage ? (
        connection.configured ? (
          <Button
            type="button"
            onClick={() => void connect()}
            disabled={redirecting}
            className={`mt-5 ${primaryButton}`}
          >
            {redirecting ? <Loader2 className="size-4 animate-spin" /> : <Plug className="size-4" />}
            {revoked ? "Reconectar conta Google" : "Conectar conta Google"}
          </Button>
        ) : (
          <div className="mx-auto mt-5 max-w-lg rounded-admin border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            <p className="font-medium">A integração ainda não foi configurada no servidor.</p>
            {missing.length > 0 && (
              <>
                <p className="mt-1">Defina as variáveis de ambiente abaixo e reinicie a API:</p>
                <ul className="mt-2 list-inside list-disc font-mono text-xs">
                  {missing.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="mt-2 text-xs">O passo a passo está no README do backend.</p>
          </div>
        )
      ) : (
        <p className="mt-5 text-sm font-medium text-brand-950/70 dark:text-white/70">
          Peça a um administrador para {revoked ? "reconectar" : "conectar"} a conta Google.
        </p>
      )}
    </div>
  );
}
