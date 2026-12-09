import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Camera,
  Eye,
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
import { AdminFormPage } from "@/pages/auth/components/AdminFormPage";
import {
  attachMember,
  type MemberAttachPayload,
} from "@/services/members.service";
import { getAllUsers, type UserBackend } from "@/services/users.service";
import { fileUrl } from "@/services/api";
import { uploadImage } from "@/services/images.service";
import { MemberLinksEditor } from "@/pages/members/components/MemberLinksEditor";
import { MemberDirectoratesSelector } from "@/pages/members/components/MemberDirectoratesSelector";

const emptyAttach: MemberAttachPayload = {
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

export default function AdminAttachMemberPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [users, setUsers] = useState<UserBackend[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [form, setForm] = useState<MemberAttachPayload>(emptyAttach);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAllUsers()
      .then((data) => {
        if (active) setUsers(data.filter((user) => !user.hasMember));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function setField<K extends keyof MemberAttachPayload>(
    field: K,
    value: MemberAttachPayload[K]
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

    if (!userId) {
      setError("Selecione um usuário para vincular.");
      return;
    }

    if (uploading) {
      toast.info("Aguarde o upload da foto terminar.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await attachMember(Number(userId), {
        ...form,
        links: (form.links ?? []).filter((link) => link.url.trim()),
        diretoriaIds: form.diretoriaIds ?? [],
      });
      toast.success("Perfil de membro vinculado com sucesso!");
      navigate("/admin/members");
    } catch (e: unknown) {
      setError(getErrorMessage(e, "Erro ao vincular perfil de membro."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminFormPage
      title="Vincular usuário"
      description="Crie um perfil público de membro para uma conta que já existe."
      breadcrumb={[
        { label: "Painel", to: "/admin/home" },
        { label: "Membros", to: "/admin/members" },
        { label: "Vincular usuário" },
      ]}
      backTo="/admin/members"
      backLabel="Voltar para membros"
      formId="attach-member-form"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/members")}
      submitLabel="Vincular perfil"
      submitting={saving}
      loading={loading}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <AdminField
          icon={UserPlus}
          label="Usuário sem perfil de membro"
          htmlFor="userId"
          className="md:col-span-2"
        >
          {users.length === 0 ? (
            <p className="rounded-admin border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300">
              Todos os usuários já possuem perfil de membro.
            </p>
          ) : (
            <select
              id="userId"
              value={userId}
              onChange={(event) => {
                setUserId(event.target.value);
                if (error) setError("");
              }}
              disabled={saving}
              className={adminSelectClasses}
            >
              <option value="">Selecione um usuário</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.nome || user.email} — {user.email} ({user.roles.join(", ")})
                </option>
              ))}
            </select>
          )}
        </AdminField>

        <div className="flex items-center gap-4 md:col-span-2">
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
              className="group relative flex size-16 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand-blue-200 bg-brand-blue-50 text-brand-blue transition-colors hover:border-brand-blue/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-brand-300"
            >
              {form.fotoPerfil ? (
                <>
                  <img
                    src={fileUrl(form.fotoPerfil)}
                    alt="Foto do membro"
                    className="size-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-brand-navy/0 text-white opacity-0 transition-all group-hover:bg-brand-navy/50 group-hover:opacity-100">
                    <Upload className="size-4" />
                  </span>
                </>
              ) : uploading ? (
                <span className="size-4 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
              ) : (
                <Camera className="size-6" />
              )}
            </button>
            {form.fotoPerfil && (
              <button
                type="button"
                onClick={() => setField("fotoPerfil", "")}
                disabled={saving || uploading}
                aria-label="Remover foto"
                className="absolute right-0 top-0 flex size-6 items-center justify-center rounded-full border border-brand-blue-100 bg-white text-brand-950/80 shadow-sm transition-colors hover:text-red-600 disabled:opacity-50 dark:border-brand-electric/30 dark:bg-brand-navy dark:text-white/90 dark:hover:text-red-400"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-brand-950 dark:text-white">
              Foto do perfil
            </p>
            <p className="mt-0.5 text-xs font-medium text-brand-950/80 dark:text-white/90">
              Opcional. Clique para enviar ou trocar.
            </p>
          </div>
        </div>

        <AdminField icon={UserPlus} label="Cargo" htmlFor="cargo">
          <Input
            id="cargo"
            value={form.cargo ?? ""}
            onChange={(event) => setField("cargo", event.target.value)}
            placeholder="Ex: Desenvolvedor Fullstack"
            maxLength={100}
            disabled={saving}
            className={adminInputClasses}
          />
        </AdminField>

        <AdminField icon={Eye} label="Visibilidade">
          <div className="flex h-11 items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 dark:border-brand-electric/30 dark:bg-admin-surface-soft">
            <Checkbox
              id="attach-publico"
              checked={form.exibirAoPublico ?? false}
              onCheckedChange={(checked) =>
                setField("exibirAoPublico", !!checked)
              }
              disabled={saving}
            />
            <Label
              htmlFor="attach-publico"
              className="cursor-pointer text-sm font-medium text-brand-950 dark:text-white"
            >
              Exibir ao público
            </Label>
          </div>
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

        {error && (
          <p className="flex items-center gap-1.5 rounded-admin border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 md:col-span-2">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </p>
        )}
      </div>
    </AdminFormPage>
  );
}
