import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FileText,
  Fingerprint,
  Globe,
  Server,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdminField,
  AdminFormPage,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createInfraServer,
  getInfraServer,
  infraEnvironments,
  infraServerStatuses,
  updateInfraServer,
  type InfraEnvironment,
  type InfraServerPayload,
  type InfraServerStatus,
} from "@/services/infra.service";

type FormState = {
  nome: string;
  host: string;
  porta: string;
  usuario: string;
  ambiente: InfraEnvironment;
  status: InfraServerStatus;
  chavePrivada: string;
  observacoes: string;
};

const emptyForm: FormState = {
  nome: "",
  host: "",
  porta: "22",
  usuario: "backup",
  ambiente: "PRODUCAO",
  status: "ATIVO",
  chavePrivada: "",
  observacoes: "",
};

function ServerFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    getInfraServer(Number(id))
      .then((server) => {
        if (!active) return;
        setForm({
          nome: server.nome,
          host: server.host,
          porta: String(server.porta),
          usuario: server.usuario,
          ambiente: server.ambiente,
          status: server.status,
          chavePrivada: "",
          observacoes: server.observacoes ?? "",
        });
        setFingerprint(server.chaveFingerprint);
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
  }, [id]);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 32 * 1024) {
      toast.error("O arquivo da chave é muito grande.");
      return;
    }
    try {
      const text = await file.text();
      update("chavePrivada", text);
      setFileName(file.name);
      toast.success(`Chave carregada de ${file.name}.`);
    } catch {
      toast.error("Não foi possível ler o arquivo da chave.");
    } finally {
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const porta = Number(form.porta);
    if (!form.nome.trim()) {
      toast.error("Informe um nome para o servidor.");
      return;
    }
    if (!form.host.trim()) {
      toast.error("Informe o host ou IP do servidor.");
      return;
    }
    if (!form.usuario.trim()) {
      toast.error("Informe o usuário SSH.");
      return;
    }
    if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
      toast.error("Informe uma porta SSH válida.");
      return;
    }
    if (!isEdit && !form.chavePrivada.trim()) {
      toast.error("Informe a chave privada SSH.");
      return;
    }

    const payload: InfraServerPayload = {
      nome: form.nome.trim(),
      host: form.host.trim(),
      porta,
      usuario: form.usuario.trim(),
      ambiente: form.ambiente,
      status: form.status,
      chavePrivada: form.chavePrivada.trim(),
      observacoes: form.observacoes.trim(),
    };

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateInfraServer(Number(id), payload);
        toast.success("Servidor atualizado.");
        navigate(`/admin/infra/servidores/${id}`);
      } else {
        const created = await createInfraServer(payload);
        toast.success("Servidor cadastrado. Teste a conexão para validar o acesso.");
        navigate(`/admin/infra/servidores/${created.id}`);
      }
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar o servidor.").message
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminFormPage
      title={isEdit ? "Editar servidor" : "Novo servidor"}
      description={
        isEdit
          ? "Atualize o acesso e os dados do servidor. A chave atual é mantida se o campo ficar em branco."
          : "Cadastre o acesso SSH que o painel usará para testar a conexão e coletar o inventário."
      }
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Infraestrutura", to: "/admin/infra/servidores" },
        { label: isEdit ? "Editar servidor" : "Novo servidor" },
      ]}
      backTo="/admin/infra/servidores"
      backLabel="Voltar para servidores"
      formId="infra-server-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/infra/servidores")}
      submitLabel={isEdit ? "Salvar alterações" : "Cadastrar servidor"}
      submitting={submitting}
      loading={loading}
      notFound={notFound}
    >
      <div className="space-y-7">
        <section>
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Acesso ao servidor
          </h2>
          <p className="mt-1 text-sm text-brand-950/65 dark:text-white/65">
            Use um usuário dedicado (por exemplo,{" "}
            <code>{form.usuario.trim() || "d3tec"}</code>), com senha
            bloqueada e acesso apenas por chave. Não use root.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField
              icon={Server}
              label="Nome do servidor"
              htmlFor="infra-nome"
              className="sm:col-span-2"
            >
              <Input
                id="infra-nome"
                value={form.nome}
                onChange={(event) => update("nome", event.target.value)}
                placeholder="VPS Contabo — produção"
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={Globe} label="Host ou IP" htmlFor="infra-host">
              <Input
                id="infra-host"
                value={form.host}
                onChange={(event) => update("host", event.target.value)}
                placeholder="vps.d3tec.com.br"
                disabled={submitting}
                autoComplete="off"
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={Server} label="Porta SSH" htmlFor="infra-porta">
              <Input
                id="infra-porta"
                type="number"
                min={1}
                max={65535}
                value={form.porta}
                onChange={(event) => update("porta", event.target.value)}
                disabled={submitting}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField
              icon={UserRound}
              label="Usuário SSH"
              htmlFor="infra-usuario"
            >
              <Input
                id="infra-usuario"
                value={form.usuario}
                onChange={(event) => update("usuario", event.target.value)}
                placeholder="backup"
                disabled={submitting}
                autoComplete="off"
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField
              icon={ShieldCheck}
              label="Ambiente"
              htmlFor="infra-ambiente"
            >
              <select
                id="infra-ambiente"
                value={form.ambiente}
                onChange={(event) =>
                  update("ambiente", event.target.value as InfraEnvironment)
                }
                disabled={submitting}
                className={adminSelectClasses}
              >
                {Object.entries(infraEnvironments).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField icon={Server} label="Status" htmlFor="infra-status">
              <select
                id="infra-status"
                value={form.status}
                onChange={(event) =>
                  update("status", event.target.value as InfraServerStatus)
                }
                disabled={submitting}
                className={adminSelectClasses}
              >
                {Object.entries(infraServerStatuses).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </AdminField>
          </div>
        </section>

        <section className="border-t border-brand-blue-100 pt-6 dark:border-admin-border">
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Chave SSH
          </h2>
          <p className="mt-1 text-sm text-brand-950/65 dark:text-white/65">
            A chave fica criptografada e não pode ser exibida depois de salva.
            Use uma chave <strong>sem passphrase</strong>, em formato OpenSSH ou
            PEM.
          </p>

          {isEdit && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 py-3 text-sm dark:border-brand-electric/25 dark:bg-brand-electric/10">
              <span className="flex items-center gap-2 text-brand-950/80 dark:text-white/80">
                <Fingerprint className="size-4 text-brand-blue dark:text-brand-300" />
                Fingerprint da chave atual
              </span>
              <code className="break-all text-xs font-semibold text-brand-950 dark:text-white">
                {fingerprint || "Sem chave cadastrada"}
              </code>
            </div>
          )}

          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
                {isEdit ? "Substituir chave (opcional)" : "Chave privada"}
              </span>
              <div className="flex items-center gap-2">
                {fileName && (
                  <span className="max-w-[200px] truncate text-xs text-brand-950/60 dark:text-white/60">
                    {fileName}
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={submitting}
                  className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                >
                  <Upload className="size-4" />
                  Carregar arquivo
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pem,.key,.txt,text/plain"
                  className="hidden"
                  onChange={handleFile}
                />
              </div>
            </div>

            <textarea
              value={form.chavePrivada}
              onChange={(event) => update("chavePrivada", event.target.value)}
              rows={7}
              spellCheck={false}
              autoComplete="off"
              placeholder={
                isEdit
                  ? "Deixe em branco para manter a chave atual"
                  : "-----BEGIN OPENSSH PRIVATE KEY-----"
              }
              disabled={submitting}
              className={cn(
                adminInputClasses,
                "h-auto w-full resize-y py-2 font-mono text-xs leading-5"
              )}
            />
          </div>

          <div className="mt-4 rounded-admin border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            <p className="font-semibold">Antes de salvar, prepare o servidor:</p>
            <ol className="mt-1 list-decimal space-y-0.5 pl-5">
              <li>
                Crie o usuário dedicado:{" "}
                <code className="font-mono">
                  sudo useradd --create-home --shell /bin/bash{" "}
                  {form.usuario.trim() || "d3tec"}
                </code>{" "}
                e bloqueie a senha com{" "}
                <code className="font-mono">
                  sudo passwd -l {form.usuario.trim() || "d3tec"}
                </code>
                . Se esse nome já existir no sistema, use outro: usuários de
                sistema não têm shell de login.
              </li>
              <li>
                Adicione a chave pública em{" "}
                <code className="font-mono">
                  /home/{form.usuario.trim() || "d3tec"}/.ssh/authorized_keys
                </code>
                .
              </li>
              <li>Não use root nem compartilhe a mesma chave entre pessoas.</li>
            </ol>
          </div>
        </section>

        <section className="border-t border-brand-blue-100 pt-6 dark:border-admin-border">
          <AdminField
            icon={FileText}
            label="Observações"
            htmlFor="infra-observacoes"
          >
            <textarea
              id="infra-observacoes"
              value={form.observacoes}
              onChange={(event) => update("observacoes", event.target.value)}
              rows={3}
              maxLength={4000}
              placeholder="Provedor, localização, contatos, observações de acesso..."
              disabled={submitting}
              className={cn(adminInputClasses, "h-auto w-full py-2")}
            />
          </AdminField>
        </section>
      </div>
    </AdminFormPage>
  );
}

export default function AdminInfraServerFormPage() {
  const { id } = useParams<{ id: string }>();
  return <ServerFormContent key={id ?? "new"} id={id} />;
}
