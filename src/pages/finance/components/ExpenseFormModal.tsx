import { useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  Link2,
  Receipt,
  Tag,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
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
  createServiceExpense,
  deleteServiceExpense,
  expensePaymentMethods,
  expenseStatuses,
  serviceCategories,
  updateServiceExpense,
  type ContractedService,
  type ExpensePaymentMethod,
  type ExpenseStatus,
  type ServiceCategory,
  type ServiceExpense,
  type ServiceExpensePayload,
} from "@/services/expenses.service";

type FormState = {
  serviceId: string;
  descricao: string;
  categoria: ServiceCategory;
  vencimento: string;
  valor: string;
  status: ExpenseStatus;
  pagoEm: string;
  formaPagamento: ExpensePaymentMethod | "";
  anotacao: string;
};

type Props = {
  expense: ServiceExpense | null;
  services: ContractedService[];
  onClose: () => void;
  onSaved: (options?: ExpenseSavedOptions) => void;
};

export type ExpenseSavedOptions = {
  mes?: string;
  tab?: "despesas";
};

function toFormState(expense: ServiceExpense | null): FormState {
  return {
    serviceId: expense?.serviceId ? String(expense.serviceId) : "",
    descricao: expense?.descricao ?? "",
    categoria: expense?.categoria ?? "OUTRO",
    vencimento: expense?.vencimento ?? "",
    valor: expense ? String(expense.valor) : "",
    status: expense?.status ?? "PENDENTE",
    pagoEm: expense?.pagoEm ?? "",
    formaPagamento: expense?.formaPagamento ?? "",
    anotacao: expense?.anotacao ?? "",
  };
}

export function ExpenseFormModal({ expense, services, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(expense));
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectService(value: string) {
    const selected = services.find((item) => String(item.id) === value);
    setForm((current) => {
      if (!selected || expense) {
        return { ...current, serviceId: value };
      }
      return {
        ...current,
        serviceId: value,
        descricao: selected.nome,
        categoria: selected.categoria,
        valor: String(selected.valor),
        formaPagamento: selected.formaPagamento ?? "",
      };
    });
  }

  async function save() {
    const valor = Number(form.valor.replace(",", "."));
    if (!form.descricao.trim()) {
      toast.error("Informe a descrição da despesa.");
      return;
    }
    if (Number.isNaN(valor) || valor < 0) {
      toast.error("Informe um valor válido.");
      return;
    }
    if (!form.vencimento) {
      toast.error("Informe o vencimento.");
      return;
    }

    const payload: ServiceExpensePayload = {
      serviceId: form.serviceId ? Number(form.serviceId) : null,
      descricao: form.descricao.trim(),
      categoria: form.categoria,
      vencimento: form.vencimento,
      valor,
      status: form.status,
      pagoEm: form.status === "PAGO" ? form.pagoEm || null : null,
      formaPagamento: form.formaPagamento || null,
      anotacao: form.anotacao.trim(),
    };

    setSaving(true);
    try {
      if (expense) {
        await updateServiceExpense(expense.id, payload);
        toast.success("Despesa atualizada.");
        onSaved();
      } else {
        await createServiceExpense(payload);
        toast.success("Despesa criada.");
        onSaved({ mes: payload.vencimento.slice(0, 7), tab: "despesas" });
      }
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar a despesa.").message
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!expense) return;
    setDeleting(true);
    try {
      await deleteServiceExpense(expense.id);
      toast.success("Despesa excluída.");
      onSaved();
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível excluir a despesa.").message
      );
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Modal
        isOpen
        onClose={onClose}
        title={expense ? "Editar despesa" : "Nova despesa"}
        width="2xl"
      >
      <div className="space-y-4">
        <AdminField
          icon={Link2}
          label="Serviço vinculado (opcional)"
          htmlFor="expense-servico"
        >
          <select
            id="expense-servico"
            value={form.serviceId}
            onChange={(event) => selectService(event.target.value)}
            disabled={saving}
            className={adminSelectClasses}
          >
            <option value="">Despesa avulsa</option>
            {services.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nome}
                {item.fornecedor ? ` · ${item.fornecedor}` : ""}
              </option>
            ))}
          </select>
        </AdminField>

        <AdminField
          icon={Receipt}
          label="Descrição"
          htmlFor="expense-descricao"
        >
          <Input
            id="expense-descricao"
            value={form.descricao}
            onChange={(event) => update("descricao", event.target.value)}
            placeholder="Ex: VPS de produção"
            disabled={saving}
            className={adminInputClasses}
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AdminField icon={Tag} label="Categoria" htmlFor="expense-categoria">
            <select
              id="expense-categoria"
              value={form.categoria}
              onChange={(event) =>
                update("categoria", event.target.value as ServiceCategory)
              }
              disabled={saving}
              className={adminSelectClasses}
            >
              {Object.entries(serviceCategories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </AdminField>

          <AdminField icon={Wallet} label="Valor (R$)" htmlFor="expense-valor">
            <Input
              id="expense-valor"
              inputMode="decimal"
              value={form.valor}
              onChange={(event) => update("valor", event.target.value)}
              placeholder="149,90"
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField
            icon={CalendarClock}
            label="Vencimento"
            htmlFor="expense-vencimento"
          >
            <Input
              id="expense-vencimento"
              type="date"
              value={form.vencimento}
              onChange={(event) => update("vencimento", event.target.value)}
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField icon={CheckCircle2} label="Status" htmlFor="expense-status">
            <select
              id="expense-status"
              value={form.status}
              onChange={(event) =>
                update("status", event.target.value as ExpenseStatus)
              }
              disabled={saving}
              className={adminSelectClasses}
            >
              {Object.entries(expenseStatuses).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </AdminField>

          <AdminField
            icon={CalendarClock}
            label="Pago em"
            htmlFor="expense-pago"
          >
            <Input
              id="expense-pago"
              type="date"
              value={form.pagoEm}
              onChange={(event) => update("pagoEm", event.target.value)}
              disabled={saving || form.status !== "PAGO"}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField
            icon={CreditCard}
            label="Forma de pagamento"
            htmlFor="expense-forma"
          >
            <select
              id="expense-forma"
              value={form.formaPagamento}
              onChange={(event) =>
                update(
                  "formaPagamento",
                  event.target.value as ExpensePaymentMethod | ""
                )
              }
              disabled={saving}
              className={adminSelectClasses}
            >
              <option value="">Não informada</option>
              {Object.entries(expensePaymentMethods).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </AdminField>
        </div>

        <AdminField icon={FileText} label="Anotação" htmlFor="expense-anotacao">
          <textarea
            id="expense-anotacao"
            value={form.anotacao}
            onChange={(event) => update("anotacao", event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Observações do pagamento"
            disabled={saving}
            className={cn(adminInputClasses, "h-auto min-h-[80px] w-full py-2")}
          />
        </AdminField>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {expense ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmDelete(true)}
              disabled={saving || deleting}
              className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-300 dark:hover:bg-red-500/10"
            >
              <Trash2 className="size-4" />
              Excluir despesa
            </Button>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving || deleting}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={() => void save()}
              disabled={saving || deleting}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {saving ? "Salvando..." : expense ? "Salvar despesa" : "Criar despesa"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>

    {expense && (
      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void remove()}
        title="Excluir despesa"
        message={`Tem certeza que deseja excluir a despesa "${expense.descricao}"?`}
      />
    )}
    </>
  );
}
