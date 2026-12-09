import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Copy,
  FileText,
  Loader2,
  RefreshCw,
  Send,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  clientProfileLines,
  formatCep,
  formatCnpj,
  formatCpf,
} from "@/lib/clientData";
import {
  cancelClientDataRequest,
  getClientDataRequests,
  getClientProfile,
  resendClientDataRequest,
  type ClientDataRequest,
  type ClientProfile,
} from "@/services/clientData.service";
import type { Client } from "@/services/projects.service";
import { ClientDataRequestModal } from "./ClientDataRequestModal";

type Props = {
  client: Client;
  canRequest: boolean;
};

const statusStyles: Record<string, string> = {
  PENDENTE:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  RESPONDIDO:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  CANCELADO:
    "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-200",
};

function fmtDateTime(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function statusLabel(request: ClientDataRequest) {
  if (request.status === "PENDENTE" && request.expirado) return "Link expirado";
  if (request.status === "PENDENTE") return "Aguardando cliente";
  if (request.status === "RESPONDIDO") return "Respondido";
  return "Cancelado";
}

export function ClientDataSection({ client, canRequest }: Props) {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [requests, setRequests] = useState<ClientDataRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<ClientDataRequest | null>(null);
  const [newLink, setNewLink] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([getClientProfile(client.id), getClientDataRequests(client.id)])
      .then(([profileData, requestData]) => {
        if (!active) return;
        setProfile(profileData);
        setRequests(requestData);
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
  }, [client.id, reload]);

  const latest = requests[0] ?? null;
  const isPj = profile?.tipoPessoa === "PJ";
  const lines = useMemo(() => (profile ? clientProfileLines(profile) : []), [profile]);

  function refresh() {
    setLoading(true);
    setReload((token) => token + 1);
  }

  async function copyData() {
    if (!lines.length) return;
    try {
      await navigator.clipboard.writeText(
        `DADOS CADASTRAIS — ${client.nome}\n\n${lines.join("\n")}`
      );
      toast.success("Dados copiados.");
    } catch {
      toast.error("Não foi possível copiar os dados.");
    }
  }

  async function copyNewLink() {
    if (!newLink) return;
    try {
      await navigator.clipboard.writeText(newLink);
      toast.success("Link copiado.");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  }

  async function resend(request: ClientDataRequest) {
    setBusyId(request.id);
    try {
      const updated = await resendClientDataRequest(request.id);
      setNewLink(updated.link);
      if (updated.emailEnviado) {
        toast.success("Novo link enviado para o cliente.");
      } else {
        toast.success("Novo link gerado. Copie e envie ao cliente.");
      }
      refresh();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível reenviar o link.").message
      );
    } finally {
      setBusyId(null);
    }
  }

  async function confirmCancel() {
    if (!cancelTarget) return;
    setBusyId(cancelTarget.id);
    try {
      await cancelClientDataRequest(cancelTarget.id);
      toast.success("Solicitação cancelada.");
      setCancelTarget(null);
      refresh();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível cancelar.").message
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6 lg:col-span-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            <BadgeCheck className="size-4 text-brand-blue dark:text-brand-300" />
            Dados cadastrais
          </h2>
          <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
            Informações usadas nos contratos e documentos.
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
              className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-3 py-2 text-xs font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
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
          <div className="h-4 w-3/4 animate-pulse rounded bg-brand-blue-50 dark:bg-admin-surface-hover" />
        </div>
      ) : error ? (
        <div className="mt-4 rounded-admin border border-brand-blue-100 p-4 text-sm dark:border-admin-border">
          Não foi possível carregar os dados cadastrais.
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
          <div className="mt-4">
            <div className="flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-white/10">
                <div
                  className={cn(
                    "h-full rounded-full",
                    profile && profile.completeness === 100
                      ? "bg-emerald-500"
                      : "bg-brand-blue dark:bg-brand-violet"
                  )}
                  style={{ width: `${profile?.completeness ?? 0}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-brand-950 dark:text-white">
                {profile?.completeness ?? 0}%
              </span>
            </div>
            {profile && profile.camposPendentes.length > 0 && (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                Faltando: {profile.camposPendentes.join(", ")}.
              </p>
            )}
          </div>

          {profile && profile.updatedAt ? (
            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  Tipo
                </dt>
                <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">
                  {isPj ? "Pessoa jurídica" : "Pessoa física"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  {isPj ? "CNPJ" : "CPF"}
                </dt>
                <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">
                  {isPj
                    ? profile.cnpj
                      ? formatCnpj(profile.cnpj)
                      : "—"
                    : profile.cpf
                      ? formatCpf(profile.cpf)
                      : "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  {isPj ? "Razão social" : "Nome completo"}
                </dt>
                <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">
                  {(isPj ? profile.razaoSocial : profile.nomeCompleto) || "—"}
                </dd>
              </div>
              {isPj && (profile.representanteNome || profile.representanteCpf) && (
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                    Representante legal
                  </dt>
                  <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">
                    {profile.representanteNome || "—"}
                    {profile.representanteCpf ? ` · ${formatCpf(profile.representanteCpf)}` : ""}
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  Endereço
                </dt>
                <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">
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
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  E-mail
                </dt>
                <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">
                  {profile.email || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  Telefone
                </dt>
                <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">
                  {profile.telefone || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  Última atualização
                </dt>
                <dd className="mt-0.5 text-xs text-brand-950/70 dark:text-white/70">
                  {fmtDateTime(profile.updatedAt)} ·{" "}
                  {profile.origem === "CLIENTE" ? "preenchido pelo cliente" : "preenchido pela equipe"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 rounded-admin border border-dashed border-brand-blue-200 px-4 py-5 text-center text-sm text-brand-950/60 dark:border-admin-border dark:text-white/60">
              O cliente ainda não enviou os dados cadastrais.
            </p>
          )}

          {latest && (
            <div className="mt-5 rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-brand-950/70 dark:text-white/70">
                  <FileText className="size-3.5" />
                  <span>Última solicitação:</span>
                  <span
                    className={cn(
                      "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                      statusStyles[latest.status]
                    )}
                  >
                    {statusLabel(latest)}
                  </span>
                  <span>criada em {fmtDateTime(latest.createdAt)}</span>
                  {latest.status === "RESPONDIDO" && (
                    <span>· respondida em {fmtDateTime(latest.answeredAt)}</span>
                  )}
                  {latest.status === "PENDENTE" && !latest.expirado && (
                    <span>· expira em {fmtDateTime(latest.expiresAt)}</span>
                  )}
                </div>

                {canRequest && latest.status === "PENDENTE" && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void resend(latest)}
                      disabled={busyId === latest.id}
                      className="inline-flex items-center gap-1 rounded-admin px-2 py-1 text-[11px] font-semibold text-brand-blue hover:bg-brand-blue-50 disabled:opacity-60 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                    >
                      {busyId === latest.id ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <RefreshCw className="size-3" />
                      )}
                      Reenviar
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelTarget(latest)}
                      disabled={busyId === latest.id}
                      className="inline-flex items-center gap-1 rounded-admin px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60 dark:text-red-300 dark:hover:bg-red-500/10"
                    >
                      <XCircle className="size-3" />
                      Cancelar
                    </button>
                  </div>
                )}
              </div>

              {newLink && (
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-admin bg-brand-blue-50/60 p-2 dark:bg-admin-surface-hover">
                  <span className="min-w-0 flex-1 break-all text-[11px] text-brand-950 dark:text-white">
                    {newLink}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyNewLink()}
                    className="shrink-0 rounded-admin bg-brand-blue px-2 py-1 text-[11px] font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                  >
                    Copiar
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {modalOpen && (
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

      <ConfirmModal
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => void confirmCancel()}
        title="Cancelar solicitação"
        message="O link atual deixará de funcionar. Deseja continuar?"
      />
    </section>
  );
}
