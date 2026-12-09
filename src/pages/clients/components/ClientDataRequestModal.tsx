import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Search,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { getClients } from "@/services/projects.service";
import {
  createClientDataRequest,
  getClientDataFields,
  type ClientDataField,
  type ClientDataFieldGroup,
  type ClientDataRequest,
} from "@/services/clientData.service";

type ClientOption = {
  id: number;
  nome: string;
  email: string | null;
  telefone?: string | null;
  documento?: string | null;
};

type Props = {
  client?: ClientOption | null;
  clients?: ClientOption[];
  onClose: () => void;
};

function whatsappUrl(phone: string | null | undefined, message: string) {
  const digits = (phone ?? "").replace(/\D/g, "");
  const withCountry =
    digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
  const base = withCountry ? `https://wa.me/${withCountry}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

function hostOf(url: string | null) {
  if (!url) return "d3tec.com.br";
  try {
    return new URL(url).host;
  } catch {
    return "d3tec.com.br";
  }
}

const groupOrder: ClientDataFieldGroup[] = [
  "IDENTIFICACAO",
  "ENDERECO",
  "CONTATO",
];

export function ClientDataRequestModal({ client, clients, onClose }: Props) {
  const [selectedClient, setSelectedClient] = useState<ClientOption | null>(
    client ?? null
  );
  const [options, setOptions] = useState<ClientOption[]>(clients ?? []);
  const [clientSearch, setClientSearch] = useState("");
  const [loadingClients, setLoadingClients] = useState(
    !client && !clients
  );
  const [clientsError, setClientsError] = useState(false);
  const [clientsReload, setClientsReload] = useState(0);

  const [fields, setFields] = useState<ClientDataField[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sendEmail, setSendEmail] = useState(Boolean(client?.email));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<ClientDataRequest | null>(null);

  useEffect(() => {
    if (client || clients) return;

    let active = true;
    getClients()
      .then((data) => {
        if (!active) return;
        setOptions(data);
        setClientsError(false);
      })
      .catch(() => {
        if (active) setClientsError(true);
      })
      .finally(() => {
        if (active) setLoadingClients(false);
      });

    return () => {
      active = false;
    };
  }, [client, clients, clientsReload]);

  useEffect(() => {
    let active = true;
    getClientDataFields()
      .then((data) => {
        if (!active) return;
        setFields(data);
        setSelected(new Set(data.map((field) => field.code)));
      })
      .catch(() => {
        if (active) toast.error("Não foi possível carregar os campos.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo(
    () =>
      groupOrder
        .map((group) => ({
          group,
          label: fields.find((field) => field.group === group)?.groupLabel ?? group,
          items: fields.filter((field) => field.group === group),
        }))
        .filter((item) => item.items.length > 0),
    [fields]
  );

  const filteredClients = useMemo(() => {
    const term = clientSearch.trim().toLowerCase();
    if (!term) return options;
    return options.filter((option) =>
      `${option.nome} ${option.documento ?? ""} ${option.email ?? ""}`
        .toLowerCase()
        .includes(term)
    );
  }, [options, clientSearch]);

  function toggle(code: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  function toggleGroup(group: ClientDataFieldGroup) {
    const codes = fields.filter((field) => field.group === group).map((field) => field.code);
    const allSelected = codes.every((code) => selected.has(code));
    setSelected((current) => {
      const next = new Set(current);
      codes.forEach((code) => (allSelected ? next.delete(code) : next.add(code)));
      return next;
    });
  }

  async function copyLink() {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      toast.success("Link copiado.");
    } catch {
      toast.error("Não foi possível copiar. Selecione o link manualmente.");
    }
  }

  async function submit() {
    if (!selectedClient) return;
    if (selected.size === 0) {
      toast.error("Selecione ao menos um dado para pedir.");
      return;
    }
    if (sendEmail && !selectedClient.email) {
      toast.error("Este cliente não tem e-mail cadastrado. Copie o link.");
      return;
    }

    setSaving(true);
    try {
      const request = await createClientDataRequest(selectedClient.id, {
        campos: Array.from(selected),
        enviarEmail: sendEmail,
      });
      setCreated(request);
      if (request.emailEnviado) {
        toast.success("Link enviado para o e-mail do cliente.");
      } else {
        toast.success("Link gerado. Copie e envie ao cliente.");
      }
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível gerar o link.").message
      );
    } finally {
      setSaving(false);
    }
  }

  if (!selectedClient) {
    return (
      <Modal
        isOpen
        onClose={onClose}
        title="Solicitar dados cadastrais"
        width="lg"
      >
        <div className="space-y-4">
          <p className="text-sm text-brand-950/75 dark:text-white/75">
            Escolha o cliente que vai receber o link. O tipo de pessoa (física ou
            jurídica) é sempre perguntado.
          </p>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
            <Input
              value={clientSearch}
              onChange={(event) => setClientSearch(event.target.value)}
              placeholder="Buscar por nome, documento ou e-mail"
              autoFocus
              className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
            />
          </div>

          {loadingClients ? (
            <div className="space-y-2" aria-busy="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-admin bg-brand-blue-50/60 dark:bg-admin-surface-hover"
                />
              ))}
            </div>
          ) : clientsError ? (
            <div className="rounded-admin border border-brand-blue-100 p-4 text-sm text-brand-950 dark:border-admin-border dark:text-white">
              Não foi possível carregar os clientes.
              <button
                type="button"
                onClick={() => {
                  setLoadingClients(true);
                  setClientsError(false);
                  setClientsReload((token) => token + 1);
                }}
                className="ml-2 font-semibold text-brand-blue hover:underline dark:text-brand-200"
              >
                Tentar novamente
              </button>
            </div>
          ) : filteredClients.length === 0 ? (
            <p className="rounded-admin border border-dashed border-brand-blue-200 px-4 py-6 text-center text-sm text-brand-950/60 dark:border-admin-border dark:text-white/60">
              {clientSearch
                ? "Nenhum cliente encontrado com esse termo."
                : "Nenhum cliente cadastrado."}
            </p>
          ) : (
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {filteredClients.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setSelectedClient(option);
                    setSendEmail(Boolean(option.email));
                    setCreated(null);
                    setClientSearch("");
                  }}
                  className="flex w-full items-center gap-3 rounded-admin border border-brand-blue-100 px-3 py-2.5 text-left transition-colors hover:border-brand-blue-200 hover:bg-brand-blue-50/60 dark:border-admin-border dark:hover:border-brand-magenta/50 dark:hover:bg-admin-surface-hover"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                    <Building2 className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-brand-950 dark:text-white">
                      {option.nome}
                    </span>
                    <span className="block truncate text-xs text-brand-950/60 dark:text-white/60">
                      {[option.documento, option.email]
                        .filter(Boolean)
                        .join(" · ") || "Sem documento ou e-mail cadastrado"}
                    </span>
                  </span>
                </button>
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
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  const shareLink = created?.previewLink ?? created?.link ?? null;
  const previewHost = hostOf(shareLink);
  const whatsappHref = shareLink
    ? whatsappUrl(
        selectedClient.telefone,
        `Olá, ${selectedClient.nome}! A D3TEC precisa dos seus dados cadastrais para os contratos. Preencha pelo link: ${shareLink}`
      )
    : "#";

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={created ? "Link de dados cadastrais" : "Pedir dados ao cliente"}
      width="lg"
    >
      {created ? (
        <div className="space-y-4">
          <p className="text-sm text-brand-950/75 dark:text-white/75">
            Envie este link para <strong>{selectedClient.nome}</strong>. Por
            segurança, ele não será exibido novamente.
          </p>

          <div className="overflow-hidden rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface">
            <img
              src="/og-image.jpg"
              alt="Prévia do cartão do link"
              className="aspect-[1200/630] w-full object-cover"
            />
            <div className="space-y-1 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-950/45 dark:text-white/45">
                {previewHost}
              </p>
              <p className="text-sm font-semibold text-brand-950 dark:text-white">
                Dados cadastrais — {selectedClient.nome}
              </p>
              <p className="text-xs leading-5 text-brand-950/60 dark:text-white/60">
                A D3TEC precisa dos dados cadastrais para os contratos. Preencha em
                poucos minutos.
              </p>
            </div>
          </div>

          <div className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 p-3 dark:border-admin-border dark:bg-admin-surface-hover">
            <p className="break-all text-xs text-brand-950 dark:text-white">
              {shareLink}
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-admin bg-[#25D366] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="size-4" />
              Enviar no WhatsApp
            </a>
            <Button
              type="button"
              variant="outline"
              onClick={() => void copyLink()}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Copy className="size-4" />
              Copiar link
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              Fechar
            </Button>
          </div>
          {!selectedClient.telefone && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300">
              Cliente sem telefone cadastrado — o WhatsApp vai pedir para escolher o
              contato.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-brand-950/75 dark:text-white/75">
            Marque o que precisa receber de <strong>{selectedClient.nome}</strong>. O
            tipo de pessoa (física ou jurídica) é sempre perguntado.
          </p>

          {loading ? (
            <div className="space-y-2" aria-busy="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-admin bg-brand-blue-50/60 dark:bg-admin-surface-hover"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {groups.map((group) => {
                const allSelected = group.items.every((field) =>
                  selected.has(field.code)
                );
                return (
                  <fieldset
                    key={group.group}
                    className="rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border"
                  >
                    <legend className="flex w-full items-center justify-between gap-2 px-1 text-xs font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60">
                      {group.label}
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.group)}
                        className="rounded-admin px-2 py-0.5 text-[10px] font-semibold normal-case text-brand-blue hover:bg-brand-blue-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                      >
                        {allSelected ? "Desmarcar" : "Marcar todos"}
                      </button>
                    </legend>
                    <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {group.items.map((field) => {
                        const active = selected.has(field.code);
                        return (
                          <button
                            key={field.code}
                            type="button"
                            onClick={() => toggle(field.code)}
                            aria-pressed={active}
                            className={cn(
                              "flex items-center gap-2 rounded-admin border px-2.5 py-1.5 text-left text-sm transition-colors",
                              active
                                ? "border-brand-blue/40 bg-brand-blue-50 text-brand-950 dark:border-brand-electric/40 dark:bg-brand-electric/10 dark:text-white"
                                : "border-brand-blue-100 text-brand-950/70 hover:bg-brand-blue-50/60 dark:border-admin-border dark:text-white/70 dark:hover:bg-admin-surface-hover"
                            )}
                          >
                            <span
                              className={cn(
                                "flex size-4 shrink-0 items-center justify-center rounded border",
                                active
                                  ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
                                  : "border-brand-blue-200 dark:border-admin-border"
                              )}
                            >
                              {active && <Check className="size-3" />}
                            </span>
                            <span className="min-w-0 flex-1 truncate">
                              {field.label}
                            </span>
                            {field.appliesTo !== "AMBOS" && (
                              <span className="shrink-0 rounded bg-brand-blue-100/60 px-1.5 py-0.5 text-[9px] font-bold text-brand-blue dark:bg-brand-electric/20 dark:text-brand-200">
                                {field.appliesTo}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          )}

          <label className="flex items-start gap-2 rounded-admin border border-brand-blue-100 p-3 text-sm dark:border-admin-border">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(event) => setSendEmail(event.target.checked)}
              disabled={!selectedClient.email || saving}
              className="mt-0.5 size-4 accent-brand-blue"
            />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 font-medium text-brand-950 dark:text-white">
                <Mail className="size-3.5" />
                Enviar por e-mail
              </span>
              <span className="mt-0.5 block text-xs text-brand-950/60 dark:text-white/60">
                {selectedClient.email ??
                  "Cliente sem e-mail cadastrado — copie o link."}
              </span>
            </span>
          </label>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelectedClient(null);
                setSendEmail(false);
                setCreated(null);
                setClientSearch("");
              }}
              disabled={saving}
              className="mr-auto border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              Trocar cliente
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={() => void submit()}
              disabled={saving || loading}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              <Send className="size-4" />
              {saving ? "Gerando..." : "Gerar link"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
