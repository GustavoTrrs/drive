import { useCallback, useEffect, useState } from "react";
import { Check, Copy, KeyRound, Loader2, Terminal } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createBootstrapToken,
  installServerScripts,
  type InfraBootstrapToken,
} from "@/services/infra.service";

type Props = {
  serverId: number;
  usuario: string;
  sudoAdministrativo: boolean;
  onClose: () => void;
  onInstalled: () => void;
};

function Comando({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast.error("Não foi possível copiar. Selecione o texto manualmente.");
    }
  }

  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-admin border border-brand-blue-100 bg-brand-950 p-3 pr-11 font-mono text-[11px] leading-5 text-brand-50 dark:border-admin-border dark:bg-black/40">
        <code>{texto}</code>
      </pre>
      <button
        type="button"
        onClick={() => void copiar()}
        aria-label="Copiar comando"
        title="Copiar"
        className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-admin border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
      >
        {copiado ? (
          <Check className="size-3.5 text-emerald-300" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </div>
  );
}

export function ScriptsInstallModal({
  serverId,
  usuario,
  sudoAdministrativo,
  onClose,
  onInstalled,
}: Props) {
  const [modo, setModo] = useState<"token" | "senha">("token");
  const [token, setToken] = useState<InfraBootstrapToken | null>(null);
  const [gerando, setGerando] = useState(true);
  const [erroToken, setErroToken] = useState<string | null>(null);
  const [senha, setSenha] = useState("");
  const [instalando, setInstalando] = useState(false);

  const buscarToken = useCallback(() => {
    return createBootstrapToken(serverId)
      .then((dados) => {
        setToken(dados);
        setErroToken(null);
      })
      .catch((error: unknown) => {
        setErroToken(
          toAppErrorDetails(error, "Não foi possível gerar o comando.").message
        );
      })
      .finally(() => setGerando(false));
  }, [serverId]);

  useEffect(() => {
    if (modo === "token" && !token) {
      buscarToken();
    }
  }, [modo, token, buscarToken]);

  async function instalar() {
    setInstalando(true);
    try {
      const resultado = await installServerScripts(serverId, senha);
      setSenha("");
      toast.success(resultado.mensagem || "Scripts instalados.");
      onInstalled();
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível instalar os scripts.").message
      );
    } finally {
      setInstalando(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Instalar scripts no servidor" width="2xl">
      <div className="space-y-4">
        {sudoAdministrativo && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setModo("token")}
            className={cn(
              "rounded-admin border px-3 py-2 text-left text-xs",
              modo === "token"
                ? "border-brand-blue bg-brand-blue-50/60 dark:border-brand-violet dark:bg-brand-electric/10"
                : "border-brand-blue-100 dark:border-admin-border"
            )}
          >
            <span className="flex items-center gap-1.5 font-semibold text-brand-950 dark:text-white">
              <Terminal className="size-3.5" />
              Colar no servidor
            </span>
            <span className="mt-0.5 block text-brand-950/60 dark:text-white/60">
              Um comando, uma vez. Nada de senha aqui.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setModo("senha")}
            className={cn(
              "rounded-admin border px-3 py-2 text-left text-xs",
              modo === "senha"
                ? "border-brand-blue bg-brand-blue-50/60 dark:border-brand-violet dark:bg-brand-electric/10"
                : "border-brand-blue-100 dark:border-admin-border"
            )}
          >
            <span className="flex items-center gap-1.5 font-semibold text-brand-950 dark:text-white">
              <KeyRound className="size-3.5" />
              Instalar pelo painel
            </span>
            <span className="mt-0.5 block text-brand-950/60 dark:text-white/60">
              Pede a senha de root uma vez e descarta.
            </span>
          </button>
          </div>
        )}

        {!sudoAdministrativo && (
          <p className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-3 py-2 text-[11px] leading-5 text-brand-950/70 dark:border-admin-border dark:bg-brand-electric/5 dark:text-white/70">
            A instalação pelo painel fica indisponível porque o usuário{" "}
            <code>{usuario}</code> não tem sudo administrativo — ele só pode
            executar os comandos de backup. Use o comando abaixo.
          </p>
        )}

        {modo === "token" ? (
          <div className="space-y-3">
            <p className="text-xs leading-5 text-brand-950/70 dark:text-white/70">
              Cole este comando no servidor, como root (Termius, console do
              provedor ou <code>sudo -i</code>). Ele instala os dois scripts em{" "}
              <code>/usr/local/bin</code> e libera o sudoers para{" "}
              <code>{usuario}</code>.
            </p>

            {erroToken ? (
              <div className="rounded-admin border border-red-200 bg-red-50/60 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
                {erroToken}
              </div>
            ) : gerando || !token ? (
              <div className="flex items-center gap-2 text-xs text-brand-950/60 dark:text-white/60">
                <Loader2 className="size-3.5 animate-spin" />
                Gerando comando...
              </div>
            ) : (
              <>
                <Comando texto={token.comando} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-brand-950/60 dark:text-white/60">
                  <span>
                    Válido até{" "}
                    {new Date(token.expiraEm).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · uso único
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGerando(true);
                      setErroToken(null);
                      buscarToken();
                    }}
                    disabled={gerando}
                    className="font-semibold text-brand-blue hover:underline disabled:opacity-50 dark:text-brand-300"
                  >
                    Gerar novo comando
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs leading-5 text-brand-950/70 dark:text-white/70">
              O painel conecta por SSH e roda a instalação com{" "}
              <code>sudo -S</code>. A senha vai apenas no stdin desta execução e{" "}
              <strong>não é gravada</strong> em lugar nenhum.
            </p>
            <div>
              <label
                htmlFor="scripts-senha-root"
                className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
              >
                Senha de root
              </label>
              <Input
                id="scripts-senha-root"
                type="password"
                autoComplete="new-password"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                placeholder="••••••••"
                className="mt-1"
                disabled={instalando}
              />
            </div>
            <div className="rounded-admin border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
              Use apenas se o usuário <code>{usuario}</code> ainda não tem os
              scripts instalados. Depois disso, prefira o modo por comando.
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            Fechar
          </Button>
          {modo === "token" ? (
            <Button
              type="button"
              onClick={() => {
                onInstalled();
                onClose();
              }}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              Já instalei, verificar
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => void instalar()}
              disabled={instalando || !senha.trim()}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {instalando ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              Instalar agora
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
