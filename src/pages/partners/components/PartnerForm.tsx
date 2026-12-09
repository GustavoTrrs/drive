import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Building2,
  CheckCircle2,
  ImageIcon,
  Link as LinkIcon,
  ShieldCheck,
  Upload,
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
import { fileUrl } from "@/services/api";
import { uploadImage } from "@/services/images.service";
import type { PartnerPayload } from "@/services/partners.service";

const tipos = [
  { value: "CLIENTE", label: "Cliente" },
  { value: "PARCEIRO", label: "Parceiro" },
  { value: "TECNOLOGIA", label: "Tecnologia" },
  { value: "INSTITUCIONAL", label: "Institucional" },
];

function buildTipoOptions(current: string) {
  if (tipos.some((tipo) => tipo.value === current)) return tipos;
  return [...tipos, { value: current, label: current }];
}

const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_LOGO_SIZE = 5 * 1024 * 1024;

type PartnerFormProps = {
  value: PartnerPayload;
  onChange: (next: PartnerPayload) => void;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
};

export function PartnerForm({
  value,
  onChange,
  onUploadingChange,
  disabled = false,
}: PartnerFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const logoVisible = Boolean(value.logo && failedLogo !== value.logo);

  function handleChange(field: keyof PartnerPayload, next: unknown) {
    onChange({ ...value, [field]: next });
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      toast.error("Use uma imagem PNG, JPG ou WebP.");
      input.value = "";
      return;
    }

    if (file.size > MAX_LOGO_SIZE) {
      toast.error("A logo deve ter no máximo 5 MB.");
      input.value = "";
      return;
    }

    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadImage(file);
      handleChange("logo", url);
      toast.success("Logo enviada.");
    } catch {
      toast.error("Não foi possível enviar a logo. Tente novamente.");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      input.value = "";
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <AdminField
        icon={Building2}
        label="Nome"
        htmlFor="nome"
        className="md:col-span-2"
      >
        <Input
          id="nome"
          value={value.nome}
          onChange={(event) => handleChange("nome", event.target.value)}
          placeholder="Nome do parceiro"
          maxLength={150}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField
        icon={ImageIcon}
        label="Logo"
        className="md:col-span-2"
      >
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-brand-950/80 dark:text-white/90">
            PNG, JPG ou WebP · até 5 MB
          </p>
          {value.logo && (
            <button
              type="button"
              onClick={() => handleChange("logo", "")}
              disabled={disabled || uploading}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition-colors hover:text-red-700 disabled:opacity-50 dark:text-red-400 dark:hover:text-red-300"
            >
              <X className="size-3.5" />
              Remover logo
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          onChange={handleUpload}
        />

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => fileInputRef.current?.click()}
          className="group relative flex h-48 w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-admin border-2 border-dashed border-brand-blue-200 bg-brand-blue-50/50 text-sm transition-colors hover:border-brand-blue/50 hover:bg-brand-blue-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand-electric/30 dark:bg-admin-surface-soft dark:hover:border-brand-magenta/60 dark:hover:bg-admin-surface-hover"
        >
          {logoVisible ? (
            <>
              <img
                src={fileUrl(value.logo ?? "")}
                alt="Logo do parceiro"
                onError={() => setFailedLogo(value.logo ?? null)}
                className="absolute inset-0 size-full object-contain p-6"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-brand-navy/0 text-white opacity-0 transition-all group-hover:bg-brand-navy/50 group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 rounded-admin bg-brand-navy/70 px-3 py-2 text-sm font-semibold">
                  <Upload className="size-4" />
                  Trocar logo
                </span>
              </span>
            </>
          ) : uploading ? (
            <>
              <span className="size-6 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
              <span className="text-sm font-medium text-brand-blue dark:text-brand-300">
                Enviando...
              </span>
            </>
          ) : (
            <>
              <span className="flex size-12 items-center justify-center rounded-admin bg-brand-blue-100 text-brand-blue transition-colors group-hover:bg-brand-blue-200 dark:bg-brand-electric/15 dark:text-brand-300">
                <Upload className="size-6" />
              </span>
              <span className="text-center">
                <span className="block text-sm font-semibold text-brand-950 dark:text-white">
                  Clique para enviar a logo
                </span>
                <span className="mt-1 block text-xs text-brand-950/80 dark:text-white/90">
                  A imagem será exibida com fundo transparente
                </span>
                {value.logo && failedLogo === value.logo && (
                  <span className="mt-2 block text-xs font-semibold text-red-600 dark:text-red-400">
                    A logo atual não pôde ser carregada. Envie uma nova imagem.
                  </span>
                )}
              </span>
            </>
          )}
        </button>
      </AdminField>

      <AdminField icon={LinkIcon} label="Link externo" htmlFor="link">
        <Input
          id="link"
          value={value.link ?? ""}
          onChange={(event) => handleChange("link", event.target.value)}
          placeholder="https://..."
          maxLength={255}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField icon={Building2} label="Tipo" htmlFor="tipo">
        <select
          id="tipo"
          value={value.tipo}
          onChange={(event) => handleChange("tipo", event.target.value)}
          disabled={disabled}
          className={adminSelectClasses}
        >
          {buildTipoOptions(value.tipo).map((tipo) => (
            <option key={tipo.value} value={tipo.value}>
              {tipo.label}
            </option>
          ))}
        </select>
      </AdminField>

      <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
        <div className="flex h-12 items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 dark:border-brand-electric/30 dark:bg-admin-surface-soft">
          <Checkbox
            id="ativo"
            checked={value.ativo}
            onCheckedChange={(checked) => handleChange("ativo", !!checked)}
            disabled={disabled}
          />
          <Label
            htmlFor="ativo"
            className="cursor-pointer text-sm font-medium text-brand-950 dark:text-white"
          >
            Ativo
          </Label>
          <CheckCircle2 className="ml-auto size-4 text-brand-blue dark:text-brand-300" />
        </div>

        <div className="flex h-12 items-center gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 px-4 dark:border-brand-electric/30 dark:bg-admin-surface-soft">
          <Checkbox
            id="autorizacao"
            checked={value.autorizacaoExibicao}
            onCheckedChange={(checked) =>
              handleChange("autorizacaoExibicao", !!checked)
            }
            disabled={disabled}
          />
          <Label
            htmlFor="autorizacao"
            className="cursor-pointer text-sm font-medium text-brand-950 dark:text-white"
          >
            Autorização de exibição
          </Label>
          <ShieldCheck className="ml-auto size-4 text-brand-blue dark:text-brand-300" />
        </div>
      </div>
    </div>
  );
}
