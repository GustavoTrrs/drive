import { BarChart3, FileText, Hash } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminField,
  adminInputClasses,
} from "@/pages/auth/components/AdminFormPage";
import type { IndicadorPayload } from "@/services/indicadores.service";

const textareaClasses =
  "min-h-24 rounded-admin border-brand-blue-100 bg-white px-3 py-2.5 text-sm text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60";

type IndicadorFormProps = {
  value: IndicadorPayload;
  onChange: (next: IndicadorPayload) => void;
  disabled?: boolean;
};

export function IndicadorForm({
  value,
  onChange,
  disabled = false,
}: IndicadorFormProps) {
  function handleChange(field: keyof IndicadorPayload, next: string) {
    onChange({ ...value, [field]: next });
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <AdminField icon={BarChart3} label="Nome" htmlFor="nome">
        <Input
          id="nome"
          value={value.nome}
          onChange={(event) => handleChange("nome", event.target.value)}
          placeholder="Ex: Projetos entregues"
          maxLength={150}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField icon={Hash} label="Valor" htmlFor="valor">
        <Input
          id="valor"
          value={value.valor}
          onChange={(event) => handleChange("valor", event.target.value)}
          placeholder="Ex: 150+"
          maxLength={50}
          disabled={disabled}
          className={adminInputClasses}
        />
      </AdminField>

      <AdminField
        icon={FileText}
        label="Descrição"
        htmlFor="descricao"
        className="md:col-span-2"
      >
        <Textarea
          id="descricao"
          value={value.descricao ?? ""}
          onChange={(event) => handleChange("descricao", event.target.value)}
          rows={3}
          maxLength={300}
          placeholder="Detalhe opcional do indicador"
          disabled={disabled}
          className={textareaClasses}
        />
      </AdminField>
    </div>
  );
}
