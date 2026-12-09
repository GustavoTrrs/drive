import { useState } from "react";
import {
  Building2,
  CalendarClock,
  CreditCard,
  FileText,
  Power,
  Server,
  Tag,
  Trash2,
  User,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Modal } from "@/components/shared/Modal";
import { TextEditor } from "@/components/shared/TextEditor";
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
  contractedServiceStatuses,
  createContractedService,
  deleteContractedService,
  expensePaymentMethods,
  generateServiceExpenses,
  serviceBillingCycles,
  serviceCategories,
  updateContractedService,
  type ContractedService,
  type ContractedServicePayload,
  type ContractedServiceStatus,
  type ExpensePaymentMethod,
  type ServiceBillingCycle,
  type ServiceCategory,
} from "@/services/expenses.service";

type FormState = {
  nome: string;
  fornecedor: string;
  categoria: ServiceCategory;
  descricao: string;
  valor: string;
  periodicidade: ServiceBillingCycle;
  proximoVencimento: string;
  formaPagamento: ExpensePaymentMethod | "";
  responsavel: string;
  status: ContractedServiceStatus;
  observacoes: string;
};

type Props = {
  service: ContractedService | null;
  onClose: () => void;
  onSaved: (options?: ServiceSavedOptions) => void;
};

export type ServiceSavedOptions = {
  tab?: "despesas" | "servicos";
  mes?: string;
};

function toFormState(service: ContractedService | null): FormState {
  return {
    nome: service?.nome ?? "",
    fornecedor: service?.fornecedor ?? "",
    categoria: service?.categoria ?? "OUTRO",
    descricao: service?.descricao ?? "",
    valor: service ? String(service.valor) : "",
    periodicidade: service?.periodicidade ?? "MENSAL",
    proximoVencimento: service?.proximoVencimento ?? "",
    formaPagamento: service?.formaPagamento ?? "",
    responsavel: service?.responsavel ?? "",
    status: service?.status ?? "ATIVO",
    observacoes: service?.observacoes ?? "",
  };
}

export function ServiceFormModal({ service, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(service));
  const [generateQuantity, setGenerateQuantity] = useState("0");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function save() {
    const valor = Number(form.valor.replace(",", "."));
    if (!form.nome.trim()) {
      toast.error("Informe o nome do serviço.");
      return;
    }
    if (Number.isNaN(valor) || valor < 0) {
      toast.error("Informe um valor válido.");
      return;
    }
    if (!form.proximoVencimento) {
      toast.error("Informe o próximo vencimento.");
      return;
    }

    const payload: ContractedServicePayload = {
      nome: form.nome.trim(),
      fornecedor: form.fornecedor.trim(),
      categoria: form.categoria,
      descricao: form.descricao.trim(),
      valor,
      periodicidade: form.periodicidade,
      proximoVencimento: form.proximoVencimento,
      formaPagamento: form.formaPagamento || null,
      responsavel: form.responsavel.trim(),
      status: form.status,
      observacoes: form.observacoes.trim(),
    };

    setSaving(true);
    try {
      const saved = service
        ? await updateContractedService(service.id, payload)
        : await createContractedService(payload);

      const quantity = Number(generateQuantity);
      if (!service && quantity > 0) {
        const generated = await generateServiceExpenses(saved.id, quantity);
        toast.success(
          generated.criadas > 0
            ? `Serviço criado e ${generated.criadas} despesa${
                generated.criadas === 1 ? "" : "s"
              } gerada${generated.criadas === 1 ? "" : "s"}.`
            : "Serviço criado. As despesas já existiam."
        );
        onSaved({
          tab: "despesas",
          mes: saved.proximoVencimento.slice(0, 7),
        });
      } else {
        toast.success(service ? "Serviço atualizado." : "Serviço criado.");
        onSaved(service ? undefined : { tab: "servicos" });
      }

      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar o serviço.").message
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!service) return;
    setDeleting(true);
    try {
      await deleteContractedService(service.id);
      toast.success("Serviço excluído.");
      onSaved();
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível excluir o serviço.").message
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
        title={service ? "Editar serviço" : "Novo serviço contratado"}
        width="3xl"
      >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AdminField icon={Server} label="Nome" htmlFor="service-nome">
            <Input
              id="service-nome"
              value={form.nome}
              onChange={(event) => update("nome", event.target.value)}
              placeholder="Ex: VPS Contabo"
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField
            icon={Building2}
            label="Fornecedor"
            htmlFor="service-fornecedor"
          >
            <Input
              id="service-fornecedor"
              value={form.fornecedor}
              onChange={(event) => update("fornecedor", event.target.value)}
              placeholder="Ex: Contabo"
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField icon={Tag} label="Categoria" htmlFor="service-categoria">
            <select
              id="service-categoria"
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

          <AdminField icon={Wallet} label="Valor (R$)" htmlFor="service-valor">
            <Input
              id="service-valor"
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
            label="Periodicidade"
            htmlFor="service-periodicidade"
          >
            <select
              id="service-periodicidade"
              value={form.periodicidade}
              onChange={(event) =>
                update(
                  "periodicidade",
                  event.target.value as ServiceBillingCycle
                )
              }
              disabled={saving}
              className={adminSelectClasses}
            >
              {Object.entries(serviceBillingCycles).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </AdminField>

          <AdminField
            icon={CalendarClock}
            label="Próximo vencimento"
            htmlFor="service-vencimento"
          >
            <Input
              id="service-vencimento"
              type="date"
              value={form.proximoVencimento}
              onChange={(event) =>
                update("proximoVencimento", event.target.value)
              }
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField
            icon={CreditCard}
            label="Forma de pagamento"
            htmlFor="service-forma"
          >
            <select
              id="service-forma"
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

          <AdminField
            icon={User}
            label="Responsável"
            htmlFor="service-responsavel"
          >
            <Input
              id="service-responsavel"
              value={form.responsavel}
              onChange={(event) => update("responsavel", event.target.value)}
              placeholder="Quem acompanha esta conta"
              disabled={saving}
              className={adminInputClasses}
            />
          </AdminField>

          <AdminField icon={Power} label="Status" htmlFor="service-status">
            <select
              id="service-status"
              value={form.status}
              onChange={(event) =>
                update(
                  "status",
                  event.target.value as ContractedServiceStatus
                )
              }
              disabled={saving}
              className={adminSelectClasses}
            >
              {Object.entries(contractedServiceStatuses).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </AdminField>

          {!service && (
            <AdminField
              icon={CalendarClock}
              label="Gerar despesas ao salvar"
              htmlFor="service-gerar"
            >
              <select
                id="service-gerar"
                value={generateQuantity}
                onChange={(event) => setGenerateQuantity(event.target.value)}
                disabled={saving}
                className={adminSelectClasses}
              >
                <option value="0">Não gerar agora</option>
                <option value="1">1 despesa</option>
                <option value="3">3 despesas</option>
                <option value="6">6 despesas</option>
                <option value="12">12 despesas</option>
              </select>
            </AdminField>
          )}
        </div>

        <AdminField
          icon={FileText}
          label="Descrição"
          htmlFor="service-descricao"
        >
          <textarea
            id="service-descricao"
            value={form.descricao}
            onChange={(event) => update("descricao", event.target.value)}
            rows={2}
            maxLength={500}
            placeholder="O que esse serviço cobre"
            disabled={saving}
            className={cn(adminInputClasses, "h-auto min-h-[64px] w-full py-2")}
          />
        </AdminField>

        <AdminField icon={FileText} label="Observações">
          <TextEditor
            value={form.observacoes}
            onChange={(html) => update("observacoes", html)}
            minHeight={150}
            disabled={saving}
          />
        </AdminField>

        {!service && (
          <p className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/60 px-3 py-2 text-xs text-brand-950/70 dark:border-brand-electric/25 dark:bg-brand-electric/10 dark:text-white/70">
            As despesas são geradas a partir do próximo vencimento, uma por
            competência, e não duplicam meses já lançados.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {service ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmDelete(true)}
              disabled={saving || deleting}
              className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-300 dark:hover:bg-red-500/10"
            >
              <Trash2 className="size-4" />
              Excluir serviço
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
              {saving ? "Salvando..." : service ? "Salvar serviço" : "Criar serviço"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>

    {service && (
      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void remove()}
        title="Excluir serviço"
        message={`Tem certeza que deseja excluir "${service.nome}"? Se houver despesas vinculadas, a exclusão será bloqueada; nesse caso, cancele o serviço para preservar o histórico.`}
      />
    )}
    </>
  );
}
