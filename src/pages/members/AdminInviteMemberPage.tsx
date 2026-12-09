import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Camera,
  Check,
  ChevronRight,
  Copy,
  Eye,
  Mail,
  MailWarning,
  Shield,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AdminField,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { Button } from "@/components/ui/button";
import {
  inviteMember,
  type InviteMemberPayload,
  type InviteResponse,
} from "@/services/members.service";
import { fileUrl } from "@/services/api";
import { uploadImage } from "@/services/images.service";
import { MemberLinksEditor } from "@/pages/members/components/MemberLinksEditor";
import { MemberDirectoratesSelector } from "@/pages/members/components/MemberDirectoratesSelector";

const ROLES = ["BASIC", "ADMIN"];

const emptyInvite: InviteMemberPayload = {
  nome: "",
  email: "",
  role: "BASIC",
  cargo: "",
  fotoPerfil: "",
  links: [],
  diretoriaIds: [],
  exibirAoPublico: false,
};

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

function InviteResultView({ result }: { result: InviteResponse }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(result.inviteUrl);
      setCopied(true);
      toast.success("Link copiado!");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Não foi possível copiar. Selecione o link manualmente.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to="/admin/members"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      >
        <ArrowLeft className="size-4" />
        Voltar para membros
      </Link>

      <nav
        aria-label="Breadcrumb"
        className="mt-5 flex flex-wrap items-center gap-1.5 text-sm text-brand-950/80 dark:text-white/90"
      >
        <Link to="/admin/home" className="hover:text-brand-blue dark:hover:text-brand-300">
          Painel
        </Link>
        <ChevronRight className="size-3.5 text-brand-700/60 dark:text-brand-200" />
        <Link to="/admin/members" className="hover:text-brand-blue dark:hover:text-brand-300">
          Membros
        </Link>
        <ChevronRight className="size-3.5 text-brand-700/60 dark:text-brand-200" />
        <span className="font-semibold text-brand-950 dark:text-white">
          Convite gerado
        </span>
      </nav>

      <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
        Convite gerado
      </h1>
      <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
        Envie o link para {result.email} concluir o cadastro.
      </p>

      <div className="mt-8 rounded-admin border border-brand-blue-100 bg-white p-6 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-8">
        <div
          className={
            result.emailSent
              ? "flex items-start gap-3 rounded-admin border border-brand-blue-200 bg-brand-blue-50 px-4 py-3 text-sm text-brand-950 dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-white"
              : "flex items-start gap-3 rounded-admin border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-950 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-white"
          }
        >
          {result.emailSent ? (
            <Mail className="mt-0.5 size-4 shrink-0 text-brand-blue dark:text-brand-blue-200" />
          ) : (
            <MailWarning className="mt-0.5 size-4 shrink-0 text-brand-700 dark:text-brand-300" />
          )}
          <p>
            {result.emailSent
              ? `Convite enviado para ${result.email}.`
              : `O envio automático não foi concluído. Copie o link abaixo e envie para ${result.email}.`}
          </p>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
            Link de cadastro
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              readOnly
              value={result.inviteUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="h-11 flex-1 rounded-admin border-brand-blue-100 bg-brand-blue-50/50 font-mono text-xs text-brand-950 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
            />
            <Button
              type="button"
              onClick={copyLink}
              className="h-11 gap-2 rounded-admin bg-brand-blue px-5 font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copiado" : "Copiar link"}
            </Button>
          </div>
          <p className="mt-2 text-xs font-medium text-brand-950/80 dark:text-white/90">
            Expira em {new Date(result.expiresAt).toLocaleString("pt-BR")}. O link é de uso único.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-brand-blue-100 pt-5 dark:border-admin-border sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin/members/invite")}
            className="h-11 rounded-admin border-brand-blue-200 px-5 font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:text-white dark:hover:bg-brand-electric/20"
          >
            Convidar outra pessoa
          </Button>
          <Button
            type="button"
            onClick={() => navigate("/admin/members")}
            className="h-11 rounded-admin bg-brand-blue px-5 font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            Ir para membros
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminInviteMemberPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<InviteMemberPayload>(emptyInvite);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<InviteResponse | null>(null);

  function setField<K extends keyof InviteMemberPayload>(
    field: K,
    value: InviteMemberPayload[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (error) setError("");
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      setField("fotoPerfil", await uploadImage(file));
    } catch {
      toast.error("Erro ao enviar a foto.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nome.trim()) {
      setError("Informe o nome do membro.");
      return;
    }

    if (!form.email.trim()) {
      setError("Informe o e-mail do membro.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Informe um e-mail válido.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const response = await inviteMember({
        ...form,
        nome: form.nome.trim(),
        email: form.email.trim().toLowerCase(),
        links: (form.links ?? []).filter((link) => link.url.trim()),
        diretoriaIds: form.diretoriaIds ?? [],
      });
      setResult(response);
      toast.success("Convite gerado com sucesso!");
    } catch (e: unknown) {
      setError(getErrorMessage(e, "Erro ao gerar convite."));
    } finally {
      setSaving(false);
    }
  }

  if (result) return <InviteResultView result={result} />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to="/admin/members"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      >
        <ArrowLeft className="size-4" />
        Voltar para membros
      </Link>

      <nav
        aria-label="Breadcrumb"
        className="mt-5 flex flex-wrap items-center gap-1.5 text-sm text-brand-950/80 dark:text-white/90"
      >
        <Link to="/admin/home" className="hover:text-brand-blue dark:hover:text-brand-300">
          Painel
        </Link>
        <ChevronRight className="size-3.5 text-brand-700/60 dark:text-brand-200" />
        <Link to="/admin/members" className="hover:text-brand-blue dark:hover:text-brand-300">
          Membros
        </Link>
        <ChevronRight className="size-3.5 text-brand-700/60 dark:text-brand-200" />
        <span className="font-semibold text-brand-950 dark:text-white">
          Convidar membro
        </span>
      </nav>

      <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
        Convidar membro
      </h1>
      <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
        Crie o perfil e gere um link para a pessoa definir a senha e ativar a conta.
      </p>

      <form
        id="invite-form"
        onSubmit={handleSubmit}
        className="mt-8 rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface"
      >
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col items-center gap-3 md:col-span-2">
              <div className="relative">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleUpload}
                />
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative flex size-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand-blue-200 bg-brand-blue-50 text-brand-blue transition-colors hover:border-brand-blue/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-brand-300"
                >
                  {form.fotoPerfil ? (
                    <>
                      <img
                        src={fileUrl(form.fotoPerfil)}
                        alt="Foto do membro"
                        className="size-full object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-brand-navy/0 text-white opacity-0 transition-all group-hover:bg-brand-navy/50 group-hover:opacity-100">
                        <Upload className="size-5" />
                      </span>
                    </>
                  ) : uploading ? (
                    <span className="size-5 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
                  ) : (
                    <Camera className="size-8" />
                  )}
                </button>
                {form.fotoPerfil && (
                  <button
                    type="button"
                    onClick={() => setField("fotoPerfil", "")}
                    disabled={saving || uploading}
                    aria-label="Remover foto"
                    className="absolute right-0 top-0 flex size-7 items-center justify-center rounded-full border border-brand-blue-100 bg-white text-brand-950/80 shadow-sm transition-colors hover:text-red-600 disabled:opacity-50 dark:border-brand-electric/30 dark:bg-brand-navy dark:text-white/90 dark:hover:text-red-400"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              <p className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                {uploading ? "Enviando foto..." : "Foto opcional"}
              </p>
            </div>

            <AdminField icon={UserPlus} label="Nome" htmlFor="invite-nome">
              <Input
                id="invite-nome"
                value={form.nome}
                onChange={(event) => setField("nome", event.target.value)}
                placeholder="Nome do membro"
                maxLength={150}
                disabled={saving}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={Mail} label="E-mail" htmlFor="invite-email">
              <Input
                id="invite-email"
                type="email"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                placeholder="membro@exemplo.com"
                disabled={saving}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={Shield} label="Permissão">
              <select
                id="invite-role"
                value={form.role}
                onChange={(event) => setField("role", event.target.value)}
                disabled={saving}
                className={adminSelectClasses}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField icon={Briefcase} label="Cargo" htmlFor="invite-cargo">
              <Input
                id="invite-cargo"
                value={form.cargo ?? ""}
                onChange={(event) => setField("cargo", event.target.value)}
                placeholder="Ex: Desenvolvedor Fullstack"
                maxLength={100}
                disabled={saving}
                className={adminInputClasses}
              />
            </AdminField>

            <div className="md:col-span-2">
              <MemberDirectoratesSelector
                value={form.diretoriaIds ?? []}
                onChange={(ids) => setField("diretoriaIds", ids)}
                disabled={saving}
              />
            </div>

            <div className="md:col-span-2">
              <MemberLinksEditor
                value={form.links ?? []}
                onChange={(links) => setField("links", links)}
                disabled={saving}
              />
            </div>

            <AdminField icon={Eye} label="Visibilidade" className="md:col-span-2">
              <div className="flex h-11 items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 dark:border-brand-electric/30 dark:bg-admin-surface-soft">
                <Checkbox
                  id="invite-publico"
                  checked={form.exibirAoPublico ?? false}
                  onCheckedChange={(checked) =>
                    setField("exibirAoPublico", !!checked)
                  }
                  disabled={saving}
                />
                <Label
                  htmlFor="invite-publico"
                  className="cursor-pointer text-sm font-medium text-brand-950 dark:text-white"
                >
                  Exibir ao público
                </Label>
              </div>
            </AdminField>

            {error && (
              <p className="flex items-center gap-1.5 rounded-admin border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 md:col-span-2">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-brand-blue-100 px-6 py-5 dark:border-admin-border sm:flex-row sm:items-center sm:justify-end sm:px-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin/members")}
            className="h-11 rounded-admin border-brand-blue-200 px-5 font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:text-white dark:hover:bg-brand-electric/20"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={saving || uploading}
            className="h-11 gap-2 rounded-admin bg-brand-blue px-6 font-semibold text-white shadow-lg shadow-brand-blue/20 hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
          >
            <Mail className="size-4" />
            {saving ? "Gerando convite..." : "Gerar convite"}
          </Button>
        </div>
      </form>
    </div>
  );
}
