import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, CheckCircle2, Copy, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  clientProfileLines,
  formatCep,
  formatCnpj,
  formatCpf,
} from "@/lib/clientData";
import { useAuth } from "@/contexts/AuthContext";
import {
  getClientProfile,
  type ClientProfile,
} from "@/services/clientData.service";
import { getClient, type Client } from "@/services/projects.service";
import { ClientDataRequestModal } from "@/pages/clients/components/ClientDataRequestModal";

type Props = {
  clientId: number | null;
  clientName?: string | null;
};

export function ClientDataCard({ clientId, clientName }: Props) {
  const { hasPermission } = useAuth();
  const canRequest =
    hasPermission("CLIENTS_MANAGE") ||
    hasPermission("PROJECTS_MANAGE") ||
    hasPermission("CONTRACTS_MANAGE");

  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    let active = true;

    Promise.all([getClientProfile(clientId), getClient(clientId)])
      .then(([profileData, clientData]) => {
        if (!active) return;
        setProfile(profileData);
        setClient(clientData);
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
  }, [clientId, reload]);

  const lines = useMemo(() => (profile ? clientProfileLines(profile) : []), [profile]);

  if (!clientId) return null;

  function refresh() {
    setLoading(true);
    setReload((token) => token + 1);
  }

  const complete = (profile?.completeness ?? 0) === 100;
  const isPj = profile?.tipoPessoa === "PJ";

  async function copyData() {
    if (!lines.length) return;
    try {
      await navigator.clipboard.writeText(
        `DADOS CADASTRAIS — ${clientName ?? client?.nome ?? ""}\n\n${lines.join("\n")}`
      );
      toast.success("Dados copiados.");
    } catch {
      toast.error("Não foi possível copiar os dados.");
    }
  }

  return (
    <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            <BadgeCheck className="size-4 text-brand-blue dark:text-brand-300" />
            Dados cadastrais do cliente
          </h2>
          <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
            {clientName ?? client?.nome ?? "Cliente"} · usados no contrato
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile && profile.completeness > 0 && (
            <button
              type="button"
              onClick={() => void copyData()}
              className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-100 px-3 py-2 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Copy className="size-3.5" />
              Copiar dados
            </button>
          )}
          {canRequest && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-100 px-3 py-2 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Send className="size-3.5" />
              Pedir dados
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="mt-4 space-y-2" aria-busy="true">
          <div className="h-4 w-2/3 animate-pulse rounded bg-brand-blue-50 dark:bg-admin-surface-hover" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-brand-blue-50 dark:bg-admin-surface-hover" />
        </div>
      ) : error ? (
        <div className="mt-4 rounded-admin border border-brand-blue-100 p-3 text-sm dark:border-admin-border">
          Não foi possível carregar os dados.
          <button
            type="button"
            onClick={refresh}
            className="ml-2 font-semibold text-brand-blue hover:underline dark:text-brand-200"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-white/10">
              <div
                className={cn(
                  "h-full rounded-full",
                  complete ? "bg-emerald-500" : "bg-brand-blue dark:bg-brand-violet"
                )}
                style={{ width: `${profile?.completeness ?? 0}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-brand-950 dark:text-white">
              {profile?.completeness ?? 0}%
            </span>
          </div>

          {complete ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" />
              Dados completos para o contrato.
            </p>
          ) : (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
              {profile?.camposPendentes.length
                ? `Faltando: ${profile.camposPendentes.join(", ")}.`
                : "O cliente ainda não enviou os dados cadastrais."}
            </p>
          )}

          {profile && profile.completeness > 0 && (
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  {isPj ? "CNPJ" : "CPF"}
                </dt>
                <dd className="text-brand-950 dark:text-white">
                  {isPj
                    ? profile.cnpj
                      ? formatCnpj(profile.cnpj)
                      : "—"
                    : profile.cpf
                      ? formatCpf(profile.cpf)
                      : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  Contato
                </dt>
                <dd className="text-brand-950 dark:text-white">
                  {[profile.telefone, profile.email].filter(Boolean).join(" · ") || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  Endereço
                </dt>
                <dd className="text-brand-950 dark:text-white">
                  {[
                    [profile.logradouro, profile.numero, profile.complemento]
                      .filter(Boolean)
                      .join(", "),
                    [profile.bairro, profile.cidade, profile.uf]
                      .filter(Boolean)
                      .join(" · "),
                    profile.cep ? `CEP ${formatCep(profile.cep)}` : null,
                  ]
                    .filter(Boolean)
                    .join(" — ") || "—"}
                </dd>
              </div>
            </dl>
          )}
        </>
      )}

      {modalOpen && client && (
        <ClientDataRequestModal
          client={{
            id: client.id,
            nome: client.nome,
            email: client.email,
            telefone: client.telefone,
          }}
          onClose={() => {
            setModalOpen(false);
            refresh();
          }}
        />
      )}
    </section>
  );
}
