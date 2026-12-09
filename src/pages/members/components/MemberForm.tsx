import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Briefcase,
  Camera,
  Eye,
  Lock,
  Mail,
  Shield,
  Upload,
  User,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AdminField,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { fileUrl } from "@/services/api";
import { uploadImage } from "@/services/images.service";
import { toast } from "sonner";
import type { MemberCreatePayload } from "@/services/members.service";
import { MemberLinksEditor } from "@/pages/members/components/MemberLinksEditor";
import { MemberDirectoratesSelector } from "@/pages/members/components/MemberDirectoratesSelector";

const ROLES = ["BASIC", "ADMIN"];

export type MemberFormErrors = Partial<
  Record<keyof MemberCreatePayload, string>
>;

type MemberFormProps = {
  value: MemberCreatePayload;
  onChange: (next: MemberCreatePayload) => void;
  errors?: MemberFormErrors;
  onClearErrors?: () => void;
  isEdit?: boolean;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
};

export function MemberForm({
  value,
  onChange,
  errors = {},
  onClearErrors,
  isEdit = false,
  onUploadingChange,
  disabled = false,
}: MemberFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  function handleChange(field: keyof MemberCreatePayload, next: unknown) {
    onChange({ ...value, [field]: next });
    onClearErrors?.();
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadImage(file);
      handleChange("fotoPerfil", url);
    } catch {
      toast.error("Erro ao enviar a foto.");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      event.target.value = "";
    }
  }

  return (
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
            disabled={disabled || uploading}
            onClick={() => fileInputRef.current?.click()}
            className="group relative flex size-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand-blue-200 bg-brand-blue-50 text-brand-blue transition-colors hover:border-brand-blue/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-brand-300"
          >
            {value.fotoPerfil ? (
              <>
                <img
                  src={fileUrl(value.fotoPerfil)}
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

          {value.fotoPerfil && (
            <button
              type="button"
              onClick={() => handleChange("fotoPerfil", "")}
              disabled={disabled || uploading}
              aria-label="Remover foto"
              className="absolute right-0 top-0 flex size-7 items-center justify-center rounded-full border border-brand-blue-100 bg-white text-brand-950/80 shadow-sm transition-colors hover:text-red-600 disabled:opacity-50 dark:border-brand-electric/30 dark:bg-brand-navy dark:text-white/90 dark:hover:text-red-400"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
        <p className="text-xs font-medium text-brand-950/80 dark:text-white/90">
          {uploading ? "Enviando foto..." : "Clique na foto para enviar ou trocar"}
        </p>
      </div>

      <AdminField icon={User} label="Nome" htmlFor="nome">
        <Input
          id="nome"
          value={value.nome}
          onChange={(event) => handleChange("nome", event.target.value)}
          placeholder="Nome do membro"
          maxLength={150}
          disabled={disabled}
          className={adminInputClasses}
        />
        {errors.nome && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
            <AlertCircle className="size-3.5" />
            {errors.nome}
          </p>
        )}
      </AdminField>

      <AdminField icon={Mail} label="E-mail" htmlFor="email">
        <Input
          id="email"
          type="email"
          value={value.email}
          onChange={(event) => handleChange("email", event.target.value)}
          placeholder="membro@exemplo.com"
          disabled={disabled}
          className={adminInputClasses}
        />
        {errors.email && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
            <AlertCircle className="size-3.5" />
            {errors.email}
          </p>
        )}
      </AdminField>

      <AdminField
        icon={Lock}
        label={isEdit ? "Nova senha" : "Senha"}
        htmlFor="password"
      >
        <Input
          id="password"
          type="password"
          value={value.password}
          onChange={(event) => handleChange("password", event.target.value)}
          placeholder={isEdit ? "Deixe em branco para manter" : "Mínimo de 6 caracteres"}
          disabled={disabled}
          className={adminInputClasses}
        />
        {errors.password && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
            <AlertCircle className="size-3.5" />
            {errors.password}
          </p>
        )}
      </AdminField>

      <AdminField icon={Shield} label="Permissão">
        {isEdit ? (
          <div className="flex h-11 items-center justify-between rounded-admin border border-brand-blue-100 bg-brand-blue-50/60 px-3 text-sm dark:border-brand-electric/30 dark:bg-admin-surface-soft">
            <span className="font-semibold text-brand-950 dark:text-white">
              {value.role}
            </span>
            <Link
              to="/admin/users"
              className="text-xs font-semibold text-brand-blue hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
            >
              Gerenciar em Usuários
            </Link>
          </div>
        ) : (
          <select
            id="role"
            value={value.role}
            onChange={(event) => handleChange("role", event.target.value)}
            disabled={disabled}
            className={adminSelectClasses}
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        )}
      </AdminField>

      <AdminField icon={Briefcase} label="Cargo" htmlFor="cargo">
        <Input
          id="cargo"
          value={value.cargo ?? ""}
          onChange={(event) => handleChange("cargo", event.target.value)}
          placeholder="Ex: Desenvolvedor Fullstack"
          maxLength={100}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField icon={Eye} label="Visibilidade">
        <div className="flex h-11 items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 dark:border-brand-electric/30 dark:bg-admin-surface-soft">
          <Checkbox
            id="exibirAoPublico"
            checked={value.exibirAoPublico ?? false}
            onCheckedChange={(checked) =>
              handleChange("exibirAoPublico", !!checked)
            }
            disabled={disabled}
          />
          <Label
            htmlFor="exibirAoPublico"
            className="cursor-pointer text-sm font-medium text-brand-950 dark:text-white"
          >
            Exibir ao público
          </Label>
        </div>
      </AdminField>

      <div className="md:col-span-2">
        <MemberDirectoratesSelector
          value={value.diretoriaIds ?? []}
          onChange={(ids) => handleChange("diretoriaIds", ids)}
          disabled={disabled}
        />
      </div>

      <div className="md:col-span-2">
        <MemberLinksEditor
          value={value.links ?? []}
          onChange={(links) => handleChange("links", links)}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
