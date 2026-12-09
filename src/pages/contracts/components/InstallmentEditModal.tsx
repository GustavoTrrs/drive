import { useState } from "react";
import { CalendarClock, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdminField,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  installmentStatuses,
  updateInstallment,
  type Installment,
  type InstallmentStatus,
} from "@/services/installments.service";

type FormState = {
  valor: string;
  vencimento: string;
  status: InstallmentStatus;
  pagoEm: string;
  anotacao: string;
};

type Props = {
  installment: Installment | null;
  onClose: () => void;
  onSaved: () => void;
};

function toFormState(installment: Installment): FormState {
  return {
    valor: String(installment.valor ?? 0),
    vencimento: installment.vencimento,
    status: installment.status,
    pagoEm: installment.pagoEm ?? "",
    anotacao: installment.anotacao ?? "",
  };
}

export function InstallmentEditModal({ installment, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(() =>
    installment
      ? toFormState(installment)
      : { valor: "0", vencimento: "", status: "PENDENTE", pagoEm: "", anotacao: "" }
  );
  const [saving, setSaving] = useState(false);

  if (!installment) return null;

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function save() {
    const valor = Number(form.valor.replace(",", "."));
    if (Number.isNaN(valor) || valor < 0) {
      toast.error("Informe um valor válido.");
      return;
    }
    if (!form.vencimento) {
      toast.error("Informe o vencimento.");
      return;
    }

    setSaving(true);
    try {
      await updateInstallment(installment!.id, {
        valor,
        vencimento: form.vencimento,
        status: form.status,
        pagoEm: form.status === "PAGO" ? form.pagoEm || null : form.pagoEm || null,
        anotacao: form.anotacao.trim(),
      });
      toast.success("Fatura atualizada.");
      onSaved();
      onClose();
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível salvar a fatura.").message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={`Fatura ${installment.numero}`} width="lg">
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AdminField icon={Wallet} label="Valor (R$)" htmlFor="installment-valor">
            <Input
              id="installment-valor"
              inputMode="decimal"
              value={form.valor}
              onChange={(event) => update("valor", event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField icon={CalendarClock} label="Vencimento" htmlFor="installment-vencimento">
            <Input
              id="installment-vencimento"
              type="date"
              value={form.vencimento}
              onChange={(event) => update("vencimento", event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField icon={Wallet} label="Status" htmlFor="installment-status">
            <select
              id="installment-status"
              value={form.status}
              onChange={(event) => update("status", event.target.value as InstallmentStatus)}
              disabled={saving}
              className={adminSelectClasses}
            >
              {Object.entries(installmentStatuses).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField icon={CalendarClock} label="Pago em" htmlFor="installment-pago">
            <Input
              id="installment-pago"
              type="date"
              value={form.pagoEm}
              onChange={(event) => update("pagoEm", event.target.value)}
              disabled={saving || form.status !== "PAGO"}
              className={adminInputClasses}
            />
          </AdminField>
        </div>

        <AdminField icon={Wallet} label="Anotação" htmlFor="installment-anotacao">
          <textarea
            id="installment-anotacao"
            value={form.anotacao}
            onChange={(event) => update("anotacao", event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="O que foi combinado com o cliente"
            disabled={saving}
            className={cn(adminInputClasses, "h-auto min-h-[80px] w-full py-2")}
          />
        </AdminField>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          {form.status !== "PAGO" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => update("status", "PAGO")}
              disabled={saving}
              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
            >
              Marcar como pago
            </Button>
          )}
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
            onClick={() => void save()}
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : "Salvar fatura"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
