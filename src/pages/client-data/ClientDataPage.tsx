import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, FileText, Loader2, Moon, Send, ShieldCheck, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import {
  fieldPlaceholder,
  isValidCep,
  isValidCnpj,
  isValidCpf,
  lookupCep,
  maritalStatusOptions,
  maskForField,
  onlyDigits,
  ufOptions,
  visibleFields,
} from "@/lib/clientData";
import { toAppErrorDetails } from "@/lib/appError";
import {
  getPublicClientData,
  submitPublicClientData,
  type ClientDataField,
  type ClientDataPayload,
  type ClientPersonType,
  type MaritalStatus,
  type PublicClientData,
} from "@/services/clientData.service";

const inputClasses =
  "h-11 rounded-admin border-brand-blue-100 bg-white text-brand-950 placeholder:text-brand-950/40 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/50";

const selectClasses =
  "h-11 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-admin-border dark:bg-admin-surface dark:text-white";

const groupOrder = ["IDENTIFICACAO", "ENDERECO", "CONTATO"] as const;

function profileValue(perfil: PublicClientData["perfil"], code: string) {
  const map: Record<string, string | null> = {
    NOME_COMPLETO: perfil.nomeCompleto,
    CPF: perfil.cpf,
    RG: perfil.rg,
    ORGAO_EMISSOR: perfil.orgaoEmissor,
    DATA_NASCIMENTO: perfil.dataNascimento,
    ESTADO_CIVIL: perfil.estadoCivil,
    PROFISSAO: perfil.profissao,
    RAZAO_SOCIAL: perfil.razaoSocial,
    NOME_FANTASIA: perfil.nomeFantasia,
    CNPJ: perfil.cnpj,
    INSCRICAO_ESTADUAL: perfil.inscricaoEstadual,
    REPRESENTANTE_NOME: perfil.representanteNome,
    REPRESENTANTE_CPF: perfil.representanteCpf,
    REPRESENTANTE_CARGO: perfil.representanteCargo,
    CEP: perfil.cep,
    LOGRADOURO: perfil.logradouro,
    NUMERO: perfil.numero,
    COMPLEMENTO: perfil.complemento,
    BAIRRO: perfil.bairro,
    CIDADE: perfil.cidade,
    UF: perfil.uf,
    EMAIL: perfil.email,
    TELEFONE: perfil.telefone,
  };
  return map[code] ?? "";
}

function toPayload(
  tipoPessoa: ClientPersonType,
  values: Record<string, string>,
  consentimento: boolean
): ClientDataPayload {
  const value = (code: string) => {
    const raw = values[code]?.trim();
    return raw ? raw : null;
  };

  return {
    tipoPessoa,
    nomeCompleto: value("NOME_COMPLETO"),
    cpf: value("CPF"),
    rg: value("RG"),
    orgaoEmissor: value("ORGAO_EMISSOR"),
    dataNascimento: value("DATA_NASCIMENTO"),
    estadoCivil: (value("ESTADO_CIVIL") as MaritalStatus | null) ?? null,
    profissao: value("PROFISSAO"),
    razaoSocial: value("RAZAO_SOCIAL"),
    nomeFantasia: value("NOME_FANTASIA"),
    cnpj: value("CNPJ"),
    inscricaoEstadual: value("INSCRICAO_ESTADUAL"),
    representanteNome: value("REPRESENTANTE_NOME"),
    representanteCpf: value("REPRESENTANTE_CPF"),
    representanteCargo: value("REPRESENTANTE_CARGO"),
    cep: value("CEP"),
    logradouro: value("LOGRADOURO"),
    numero: value("NUMERO"),
    complemento: value("COMPLEMENTO"),
    bairro: value("BAIRRO"),
    cidade: value("CIDADE"),
    uf: value("UF"),
    email: value("EMAIL"),
    telefone: value("TELEFONE"),
    consentimentoLgpd: consentimento,
  };
}

function FieldInput({
  field,
  value,
  onChange,
  onBlur,
}: {
  field: ClientDataField;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}) {
  if (field.code === "ESTADO_CIVIL") {
    return (
      <select
        id={`campo-${field.code}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClasses}
      >
        <option value="">Selecione</option>
        {maritalStatusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.code === "UF") {
    return (
      <select
        id={`campo-${field.code}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClasses}
      >
        <option value="">UF</option>
        {ufOptions.map((uf) => (
          <option key={uf} value={uf}>
            {uf}
          </option>
        ))}
      </select>
    );
  }

  const type = field.code === "DATA_NASCIMENTO" ? "date" : field.code === "EMAIL" ? "email" : "text";
  const inputMode =
    field.code === "TELEFONE"
      ? "tel"
      : ["CPF", "CNPJ", "CEP", "REPRESENTANTE_CPF", "NUMERO"].includes(field.code)
        ? "numeric"
        : "text";

  return (
    <Input
      id={`campo-${field.code}`}
      type={type}
      inputMode={inputMode}
      value={value}
      maxLength={
        field.code === "UF" ? 2 : field.code === "CPF" || field.code === "REPRESENTANTE_CPF" ? 14 : undefined
      }
      placeholder={fieldPlaceholder(field.code)}
      onChange={(event) => onChange(maskForField(field.code, event.target.value))}
      onBlur={onBlur}
      className={inputClasses}
    />
  );
}

export default function ClientDataPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { isDark, toggle } = useTheme();

  const [data, setData] = useState<PublicClientData | null>(null);
  const [tipoPessoa, setTipoPessoa] = useState<ClientPersonType>("PF");
  const [values, setValues] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState(
    token ? "" : "Link inválido. Solicite um novo link à D3TEC."
  );
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [cepStatus, setCepStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const lastCep = useRef("");

  useEffect(() => {
    if (!token) return;
    let active = true;

    getPublicClientData(token)
      .then((response) => {
        if (!active) return;
        setData(response);
        setTipoPessoa(response.perfil.tipoPessoa ?? "PF");
        const initial: Record<string, string> = {};
        response.campos.forEach((field) => {
          const fromProfile = profileValue(response.perfil, field.code);
          const fallback =
            field.code === "EMAIL"
              ? response.clientEmail
              : field.code === "TELEFONE"
                ? response.clientTelefone
                : null;
          initial[field.code] = maskForField(field.code, fromProfile || fallback || "");
        });
        setValues(initial);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            toAppErrorDetails(err, "Não foi possível abrir o formulário.").message
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const visible = useMemo(
    () => (data ? visibleFields(data.campos, tipoPessoa) : []),
    [data, tipoPessoa]
  );

  const groups = useMemo(
    () =>
      groupOrder
        .map((group) => ({
          group,
          label: data?.campos.find((field) => field.group === group)?.groupLabel ?? group,
          items: visible.filter((field) => field.group === group),
        }))
        .filter((item) => item.items.length > 0),
    [data, visible]
  );

  async function fillFromCep(rawCep: string) {
    const digits = onlyDigits(rawCep);
    if (digits.length !== 8 || lastCep.current === digits) return;

    lastCep.current = digits;
    setCepStatus("loading");
    try {
      const result = await lookupCep(digits);
      if (!result) {
        lastCep.current = "";
        setCepStatus("error");
        return;
      }

      setValues((current) => {
        const next = { ...current };
        const applyIfVisible = (code: string, value: string | null) => {
          if (value && visible.some((field) => field.code === code)) {
            next[code] = value;
          }
        };
        applyIfVisible("LOGRADOURO", result.logradouro);
        applyIfVisible("BAIRRO", result.bairro);
        applyIfVisible("CIDADE", result.localidade);
        applyIfVisible("UF", result.uf);
        return next;
      });
      setCepStatus("ok");
    } catch {
      lastCep.current = "";
      setCepStatus("error");
    }
  }

  function setValue(code: string, value: string) {
    setValues((current) => ({ ...current, [code]: value }));

    if (code === "CEP") {
      const digits = onlyDigits(value);
      if (digits.length === 8 && onlyDigits(values.CEP).length !== 8) {
        void fillFromCep(value);
      }
      if (digits.length < 8) {
        setCepStatus("idle");
      }
    }
  }

  function validate() {
    for (const field of visible) {
      const value = (values[field.code] ?? "").trim();
      if (field.required && !value) {
        return `Informe ${field.label.toLowerCase()}.`;
      }
      if (
        ["CPF", "REPRESENTANTE_CPF"].includes(field.code) &&
        value &&
        !isValidCpf(value)
      ) {
        return `${field.label} inválido.`;
      }
      if (field.code === "CNPJ" && value && !isValidCnpj(value)) {
        return "CNPJ inválido.";
      }
      if (field.code === "CEP" && value && !isValidCep(value)) {
        return "CEP inválido.";
      }
    }
    if (!consent) {
      return "É necessário autorizar o uso dos seus dados.";
    }
    return null;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setError("");
    setSaving(true);
    try {
      await submitPublicClientData(token, toPayload(tipoPessoa, values, consent));
      setDone(true);
    } catch (err: unknown) {
      setError(
        toAppErrorDetails(err, "Não foi possível enviar seus dados.").message
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-brand-navy sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <span className="font-heading text-xl font-bold tracking-tight text-brand-950 dark:text-white">
            D3TEC
          </span>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-medium text-brand-950/50 dark:text-white/50 sm:inline">
              Área segura de cadastro
            </span>
            <button
              type="button"
              onClick={(event) => toggle({ x: event.clientX, y: event.clientY })}
              title={isDark ? "Modo claro" : "Modo escuro"}
              aria-label={
                isDark ? "Alternar para modo claro" : "Alternar para modo escuro"
              }
              className="flex size-9 items-center justify-center rounded-admin border border-brand-blue-100 text-brand-950/60 transition-colors hover:bg-brand-blue-50 hover:text-brand-950 dark:border-admin-border dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-white"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-blue-100 bg-white p-6 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-8">
          {loading ? (
            <div className="flex items-center gap-3 py-16 text-sm text-brand-950/60 dark:text-white/60">
              <Loader2 className="size-5 animate-spin text-brand-blue" />
              Carregando formulário...
            </div>
          ) : done ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto size-12 text-emerald-500" />
              <h1 className="mt-4 font-heading text-2xl font-bold text-brand-950 dark:text-white">
                Dados enviados
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-950/70 dark:text-white/70">
                Obrigado, {data?.clientNome}. Recebemos seus dados cadastrais e já
                podemos usá-los nos contratos e documentos da D3TEC.
              </p>
            </div>
          ) : !data ? (
            <div className="py-10 text-center">
              <FileText className="mx-auto size-10 text-brand-950/30 dark:text-white/30" />
              <h1 className="mt-4 font-heading text-xl font-bold text-brand-950 dark:text-white">
                Não foi possível abrir o link
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-950/70 dark:text-white/70">
                {error || "Link inválido ou expirado."}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="font-heading text-2xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-3xl">
                  Seus dados cadastrais
                </h1>
                <p className="mt-2 text-sm leading-6 text-brand-950/70 dark:text-white/70">
                  Olá, {data.clientNome}. Preencha os dados abaixo para agilizar os
                  contratos com a D3TEC.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-admin border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                    Tipo de pessoa
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["PF", "PJ"] as const).map((tipo) => (
                      <button
                        key={tipo}
                        type="button"
                        onClick={() => {
                          setTipoPessoa(tipo);
                          setError("");
                        }}
                        aria-pressed={tipoPessoa === tipo}
                        className={
                          tipoPessoa === tipo
                            ? "rounded-admin border border-brand-blue bg-brand-blue-50 px-3 py-2 text-sm font-semibold text-brand-950 dark:border-brand-violet dark:bg-brand-violet/15 dark:text-white"
                            : "rounded-admin border border-brand-blue-100 px-3 py-2 text-sm font-medium text-brand-950/70 hover:bg-brand-blue-50/60 dark:border-admin-border dark:text-white/70 dark:hover:bg-admin-surface-hover"
                        }
                      >
                        {tipo === "PF" ? "Pessoa física" : "Pessoa jurídica"}
                      </button>
                    ))}
                  </div>
                </div>

                {groups.map((group) => (
                  <fieldset key={group.group} className="space-y-3">
                    <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                      {group.label}
                    </legend>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {group.items.map((field) => (
                        <div
                          key={field.code}
                          className={
                            ["LOGRADOURO", "COMPLEMENTO", "EMAIL"].includes(field.code)
                              ? "sm:col-span-2"
                              : undefined
                          }
                        >
                          <Label
                            htmlFor={`campo-${field.code}`}
                            className="text-xs font-medium text-brand-950/80 dark:text-white/80"
                          >
                            {field.label}
                            {field.required && (
                              <span className="ml-0.5 text-red-500">*</span>
                            )}
                          </Label>
                          <div className="mt-1">
                            <FieldInput
                              field={field}
                              value={values[field.code] ?? ""}
                              onChange={(value) => setValue(field.code, value)}
                              onBlur={
                                field.code === "CEP"
                                  ? () =>
                                      void fillFromCep(values[field.code] ?? "")
                                  : undefined
                              }
                            />
                            {field.code === "CEP" && cepStatus !== "idle" && (
                              <p
                                className={cn(
                                  "mt-1 text-[11px]",
                                  cepStatus === "ok"
                                    ? "text-emerald-700 dark:text-emerald-300"
                                    : cepStatus === "error"
                                      ? "text-amber-700 dark:text-amber-300"
                                      : "text-brand-950/50 dark:text-white/50"
                                )}
                              >
                                {cepStatus === "loading"
                                  ? "Buscando endereço no ViaCEP..."
                                  : cepStatus === "ok"
                                    ? "Endereço preenchido pelo ViaCEP."
                                    : "CEP não encontrado — preencha o endereço."}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                ))}

                <label className="flex items-start gap-2 rounded-admin border border-brand-blue-100 bg-slate-50 p-3 text-sm text-brand-950/80 dark:border-admin-border dark:bg-admin-surface-hover dark:text-white/80">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-0.5 size-4 accent-brand-blue"
                  />
                  <span>
                    <span className="flex items-center gap-1.5 font-semibold text-brand-950 dark:text-white">
                      <ShieldCheck className="size-4 text-brand-blue" />
                      Autorizo o uso dos meus dados
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-brand-950/60 dark:text-white/60">
                      Os dados serão usados pela D3TEC para elaboração de contratos,
                      documentos e comunicações relacionadas aos serviços contratados.
                    </span>
                  </span>
                </label>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={saving}
                    className="h-11 rounded-admin bg-brand-blue px-6 text-white hover:bg-brand-blue-deep"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        Enviar meus dados
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-brand-950/40 dark:text-white/40">
          Em caso de dúvida, fale com a D3TEC pelo site d3tec.com.br.
        </p>
      </div>
    </div>
  );
}
