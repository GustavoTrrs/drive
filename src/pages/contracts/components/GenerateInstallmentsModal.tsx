import { useState } from "react";
import { CalendarClock, Hash, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdminField,
  adminInputClasses,
} from "@/pages/auth/components/AdminFormPage";
import { toAppErrorDetails } from "@/lib/appError";
import { generateInstallments } from "@/services/installments.service";

type Props = {
  contractId: number;
  onClose: () => void;
  onSaved: () => void;
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function GenerateInstallmentsModal({ contractId, onClose, onSaved }: Props) {
  const [quantidade, setQuantidade] = useState("1");
  const [primeiroVencimento, setPrimeiroVencimento] = useState(today());
  const [valor, setValor] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    const quantity = Number(quantidade);
    if (!quantity || quantity < 1) {
      toast.error("Informe a quantidade de faturas.");
      return;
    }
    if (!primeiroVencimento) {
      toast.error("Informe o primeiro vencimento.");
      return;
    }

    setSaving(true);
    try {
      await generateInstallments(contractId, {
        quantidade: quantity,
        primeiroVencimento,
        valor: valor.trim() ? Number(valor.replace(",", ".")) : null,
      });
      toast.success("Faturas geradas.");
      onSaved();
      onClose();
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível gerar as faturas.").message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Gerar faturas" width="lg">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/70 dark:text-white/70">
          As faturas são criadas mês a mês a partir do primeiro vencimento. Sem valor
          informado, usamos o valor do contrato (ou a divisão pelas parcelas).
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <AdminField icon={Hash} label="Quantidade" htmlFor="generate-quantidade">
            <Input
              id="generate-quantidade"
              inputMode="numeric"
              value={quantidade}
              onChange={(event) => setQuantidade(event.target.value.replace(/\D/g, ""))}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField icon={CalendarClock} label="Primeiro vencimento" htmlFor="generate-vencimento">
            <Input
              id="generate-vencimento"
              type="date"
              value={primeiroVencimento}
              onChange={(event) => setPrimeiroVencimento(event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
          <AdminField icon={Wallet} label="Valor (opcional)" htmlFor="generate-valor">
            <Input
              id="generate-valor"
              inputMode="decimal"
              value={valor}
              onChange={(event) => setValor(event.target.value)}
              placeholder="Usar do contrato"
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>
        </div>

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
            onClick={() => void save()}
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Gerando..." : "Gerar faturas"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
