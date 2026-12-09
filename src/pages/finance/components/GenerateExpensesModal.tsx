import { useState } from "react";
import { CalendarClock, Repeat } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import {
  AdminField,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { toAppErrorDetails } from "@/lib/appError";
import { formatCurrency } from "@/services/contracts.service";
import {
  generateServiceExpenses,
  serviceBillingCycles,
  type ContractedService,
  type GenerateServiceExpensesResponse,
} from "@/services/expenses.service";

type Props = {
  service: ContractedService;
  onClose: () => void;
  onGenerated: (result: GenerateServiceExpensesResponse) => void;
};

function fmtDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

export function GenerateExpensesModal({ service, onClose, onGenerated }: Props) {
  const [quantity, setQuantity] = useState("12");
  const [saving, setSaving] = useState(false);

  async function generate() {
    setSaving(true);
    try {
      const result = await generateServiceExpenses(
        service.id,
        Number(quantity)
      );
      toast.success(
        result.criadas > 0
          ? `${result.criadas} despesa${
              result.criadas === 1 ? "" : "s"
            } gerada${result.criadas === 1 ? "" : "s"}${
              result.ignoradas > 0
                ? ` · ${result.ignoradas} já existia${
                    result.ignoradas === 1 ? "" : "m"
                  }`
                : ""
            }.`
          : "Nenhuma despesa nova: as competências já existiam."
      );
      onGenerated(result);
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível gerar as despesas.").message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Gerar despesas" width="lg">
      <div className="space-y-4">
        <div className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/60 p-4 dark:border-brand-electric/25 dark:bg-brand-electric/10">
          <p className="font-semibold text-brand-950 dark:text-white">
            {service.nome}
          </p>
          <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
            {formatCurrency(service.valor)} ·{" "}
            {serviceBillingCycles[service.periodicidade]} · próximo vencimento{" "}
            {fmtDate(service.proximoVencimento)}
          </p>
        </div>

        <AdminField
          icon={CalendarClock}
          label="Quantidade de despesas"
          htmlFor="generate-quantity"
        >
          <select
            id="generate-quantity"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            disabled={saving}
            className={adminSelectClasses}
          >
            <option value="1">1 despesa</option>
            <option value="3">3 despesas</option>
            <option value="6">6 despesas</option>
            <option value="12">12 despesas</option>
          </select>
        </AdminField>

        <p className="flex items-start gap-2 text-xs leading-5 text-brand-950/65 dark:text-white/65">
          <Repeat className="mt-0.5 size-3.5 shrink-0" />
          A geração começa no próximo vencimento e segue a periodicidade do
          serviço. Competências que já existem são ignoradas, sem duplicar.
        </p>

        <div className="flex justify-end gap-2 pt-1">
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
            onClick={() => void generate()}
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Gerando..." : "Gerar despesas"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
