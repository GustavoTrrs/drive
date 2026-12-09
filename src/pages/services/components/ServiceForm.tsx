import {
  FileText,
  ImageIcon,
  Lightbulb,
  Link as LinkIcon,
  Package,
  Star,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TextEditor } from "@/components/shared/TextEditor";
import {
  AdminField,
  adminInputClasses,
} from "@/pages/auth/components/AdminFormPage";
import { getIcon, iconOptions } from "@/utils/icons";
import { cn } from "@/lib/utils";
import type { ServicePayload } from "@/services/services.service";

const textareaClasses =
  "min-h-20 rounded-admin border-brand-blue-100 bg-white px-3 py-2.5 text-sm text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60";

type ServiceFormProps = {
  value: ServicePayload;
  onChange: (next: ServicePayload) => void;
  disabled?: boolean;
};

export function ServiceForm({
  value,
  onChange,
  disabled = false,
}: ServiceFormProps) {
  function handleChange(field: keyof ServicePayload, next: string) {
    onChange({ ...value, [field]: next });
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <AdminField
        icon={Package}
        label="Nome"
        htmlFor="nome"
        className="md:col-span-2"
      >
        <Input
          id="nome"
          value={value.nome}
          onChange={(event) => handleChange("nome", event.target.value)}
          placeholder="Nome do serviço"
          maxLength={150}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField
        icon={ImageIcon}
        label="Ícone"
        className="md:col-span-2"
      >
        <div className="max-h-48 overflow-y-auto rounded-admin border border-brand-blue-100 bg-white p-2 dark:border-brand-electric/30 dark:bg-admin-surface-soft">
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
            <button
              type="button"
              onClick={() => handleChange("icone", "")}
              disabled={disabled}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-admin px-1 py-2 text-xs font-medium transition-colors disabled:opacity-50",
                !value.icone
                  ? "bg-brand-blue text-white dark:bg-brand-violet"
                  : "text-brand-950/80 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-white"
              )}
            >
              <ImageIcon className="size-4" />
              Nenhum
            </button>
            {iconOptions.map((name) => {
              const IconComponent = getIcon(name);
              if (!IconComponent) return null;
              const active = value.icone === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleChange("icone", name)}
                  disabled={disabled}
                  title={name}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 rounded-admin px-1 py-2 text-xs font-medium transition-colors disabled:opacity-50",
                    active
                      ? "bg-brand-blue text-white dark:bg-brand-violet"
                      : "text-brand-950/80 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-white"
                  )}
                >
                  <IconComponent className="size-5" />
                  <span className="w-full truncate text-center">{name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </AdminField>

      <AdminField
        icon={FileText}
        label="Descrição curta"
        htmlFor="descricaoCurta"
        className="md:col-span-2"
      >
        <Textarea
          id="descricaoCurta"
          value={value.descricaoCurta}
          onChange={(event) =>
            handleChange("descricaoCurta", event.target.value)
          }
          rows={2}
          maxLength={300}
          placeholder="Resumo do serviço (até 300 caracteres)"
          disabled={disabled}
          className={textareaClasses}
        />
      </AdminField>

      <AdminField
        icon={FileText}
        label="Descrição detalhada"
        className="md:col-span-2"
      >
        <TextEditor
          value={value.descricaoDetalhada}
          onChange={(html) => handleChange("descricaoDetalhada", html)}
        />
      </AdminField>

      <AdminField
        icon={Lightbulb}
        label="Problemas que resolve"
        className="md:col-span-2"
      >
        <TextEditor
          value={value.problemasQueResolve ?? ""}
          onChange={(html) => handleChange("problemasQueResolve", html)}
        />
      </AdminField>

      <AdminField
        icon={Star}
        label="Benefícios"
        className="md:col-span-2"
      >
        <TextEditor
          value={value.beneficios ?? ""}
          onChange={(html) => handleChange("beneficios", html)}
        />
      </AdminField>

      <AdminField icon={LinkIcon} label="Texto do botão" htmlFor="ctaTexto">
        <Input
          id="ctaTexto"
          value={value.ctaTexto ?? ""}
          onChange={(event) => handleChange("ctaTexto", event.target.value)}
          placeholder="Fale conosco"
          maxLength={100}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField icon={LinkIcon} label="Link do botão" htmlFor="ctaLink">
        <Input
          id="ctaLink"
          value={value.ctaLink ?? ""}
          onChange={(event) => handleChange("ctaLink", event.target.value)}
          placeholder="/contato"
          maxLength={255}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>
    </div>
  );
}
