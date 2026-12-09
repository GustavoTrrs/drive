import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Loader2,
  Pause,
  Play,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Server,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { formatCurrency } from "@/services/contracts.service";
import {
  contractedServiceStatuses,
  expensePaymentMethods,
  expenseStatuses,
  getContractedServices,
  getExpenseSummary,
  getServiceExpenses,
  monthKey,
  serviceBillingCycles,
  serviceCategories,
  updateContractedService,
  updateServiceExpense,
  type ContractedService,
  type ContractedServicePayload,
  type ContractedServiceStatus,
  type ExpenseStatus,
  type ExpenseSummary,
  type ServiceCategory,
  type ServiceExpense,
  type ServiceExpensePayload,
} from "@/services/expenses.service";
import {
  ExpenseFormModal,
  type ExpenseSavedOptions,
} from "./components/ExpenseFormModal";
import { ExpenseOverview } from "./components/ExpenseOverview";
import { GenerateExpensesModal } from "./components/GenerateExpensesModal";
import {
  ServiceFormModal,
  type ServiceSavedOptions,
} from "./components/ServiceFormModal";

type Tab = "visao" | "despesas" | "servicos";
type ExpenseStatusFilter = ExpenseStatus | "ATRASADAS" | "";

const serviceStatusBadge: Record<ContractedServiceStatus, string> = {
  ATIVO:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  PAUSADO:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  CANCELADO:
    "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-300",
};

const serviceStatusOrder: Record<ContractedServiceStatus, number> = {
  ATIVO: 0,
  PAUSADO: 1,
  CANCELADO: 2,
};

function fmtDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function servicePayload(
  service: ContractedService,
  status = service.status
): ContractedServicePayload {
  return {
    nome: service.nome,
    fornecedor: service.fornecedor ?? "",
    categoria: service.categoria,
    descricao: service.descricao ?? "",
    valor: service.valor,
    periodicidade: service.periodicidade,
    proximoVencimento: service.proximoVencimento,
    formaPagamento: service.formaPagamento,
    responsavel: service.responsavel ?? "",
    status,
    observacoes: service.observacoes ?? "",
  };
}

function expensePayload(
  expense: ServiceExpense,
  overrides: Partial<ServiceExpensePayload> = {}
): ServiceExpensePayload {
  return {
    serviceId: expense.serviceId,
    descricao: expense.descricao,
    categoria: expense.categoria,
    vencimento: expense.vencimento,
    valor: expense.valor,
    status: expense.status,
    pagoEm: expense.pagoEm,
    formaPagamento: expense.formaPagamento,
    anotacao: expense.anotacao ?? "",
    ...overrides,
  };
}

export default function AdminExpensesPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("EXPENSES_MANAGE");

  const [tab, setTab] = useState<Tab>("visao");
  const [mes, setMes] = useState(monthKey());
  const [ano, setAno] = useState(() => new Date().getFullYear());
  const [services, setServices] = useState<ContractedService[]>([]);
  const [expenses, setExpenses] = useState<ServiceExpense[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary | null>(null);
  const [servicesLoadedAt, setServicesLoadedAt] = useState<number | null>(null);
  const [expensesLoadedKey, setExpensesLoadedKey] = useState<string | null>(
    null
  );
  const [summaryLoadedKey, setSummaryLoadedKey] = useState<string | null>(null);
  const [errorServices, setErrorServices] = useState(false);
  const [errorExpenses, setErrorExpenses] = useState(false);
  const [errorSummary, setErrorSummary] = useState(false);
  const [reload, setReload] = useState(0);

  const [expenseSearch, setExpenseSearch] = useState("");
  const [expenseStatus, setExpenseStatus] =
    useState<ExpenseStatusFilter>("");
  const [expenseCategory, setExpenseCategory] = useState<ServiceCategory | "">(
    ""
  );

  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceStatus, setServiceStatus] = useState<
    ContractedServiceStatus | ""
  >("");
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory | "">(
    ""
  );

  const [serviceModal, setServiceModal] = useState<{
    service: ContractedService | null;
  } | null>(null);
  const [expenseModal, setExpenseModal] = useState<{
    expense: ServiceExpense | null;
  } | null>(null);
  const [generateTarget, setGenerateTarget] =
    useState<ContractedService | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  const expenseRequestKey = `${mes}:${reload}`;
  const summaryRequestKey = `${ano}:${reload}`;
  const loadingServices = servicesLoadedAt !== reload;
  const loadingExpenses = expensesLoadedKey !== expenseRequestKey;
  const loadingSummary = summaryLoadedKey !== summaryRequestKey;

  useEffect(() => {
    let active = true;
    getContractedServices()
      .then((data) => {
        if (!active) return;
        setServices(data);
        setErrorServices(false);
      })
      .catch(() => {
        if (active) setErrorServices(true);
      })
      .finally(() => {
        if (active) setServicesLoadedAt(reload);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  useEffect(() => {
    let active = true;
    const requestKey = `${mes}:${reload}`;
    getServiceExpenses({ mes })
      .then((data) => {
        if (!active) return;
        setExpenses(data);
        setErrorExpenses(false);
      })
      .catch(() => {
        if (active) setErrorExpenses(true);
      })
      .finally(() => {
        if (active) setExpensesLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [mes, reload]);

  useEffect(() => {
    let active = true;
    const requestKey = `${ano}:${reload}`;
    getExpenseSummary(ano)
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setErrorSummary(false);
      })
      .catch(() => {
        if (active) setErrorSummary(true);
      })
      .finally(() => {
        if (active) setSummaryLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [ano, reload]);

  const monthTotals = useMemo(() => {
    const pago = expenses
      .filter((item) => item.status === "PAGO")
      .reduce((sum, item) => sum + item.valor, 0);
    const aberto = expenses
      .filter((item) => item.status === "PENDENTE")
      .reduce((sum, item) => sum + item.valor, 0);
    const atrasadas = expenses.filter((item) => item.atrasada);
    return { pago, aberto, atrasadas };
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const term = expenseSearch.trim().toLowerCase();
    return expenses
      .filter((expense) => {
        const matchesStatus =
          expenseStatus === "ATRASADAS"
            ? expense.atrasada
            : !expenseStatus || expense.status === expenseStatus;
        const matchesCategory =
          !expenseCategory || expense.categoria === expenseCategory;
        const matchesSearch =
          !term ||
          `${expense.descricao} ${expense.serviceNome ?? ""} ${
            expense.fornecedor ?? ""
          }`
            .toLowerCase()
            .includes(term);
        return matchesStatus && matchesCategory && matchesSearch;
      })
      .sort((first, second) =>
        first.vencimento.localeCompare(second.vencimento)
      );
  }, [expenses, expenseSearch, expenseStatus, expenseCategory]);

  const filteredServices = useMemo(() => {
    const term = serviceSearch.trim().toLowerCase();
    return services
      .filter((service) => {
        const matchesStatus =
          !serviceStatus || service.status === serviceStatus;
        const matchesCategory =
          !serviceCategory || service.categoria === serviceCategory;
        const matchesSearch =
          !term ||
          `${service.nome} ${service.fornecedor ?? ""} ${
            service.responsavel ?? ""
          }`
            .toLowerCase()
            .includes(term);
        return matchesStatus && matchesCategory && matchesSearch;
      })
      .sort(
        (first, second) =>
          serviceStatusOrder[first.status] - serviceStatusOrder[second.status] ||
          first.proximoVencimento.localeCompare(second.proximoVencimento) ||
          first.nome.localeCompare(second.nome, "pt-BR")
      );
  }, [services, serviceSearch, serviceStatus, serviceCategory]);

  async function markPaid(expense: ServiceExpense) {
    setSavingId(expense.id);
    try {
      await updateServiceExpense(
        expense.id,
        expensePayload(expense, {
          status: "PAGO",
          pagoEm: expense.pagoEm ?? todayIso(),
        })
      );
      toast.success("Despesa marcada como paga.");
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível atualizar a despesa.").message
      );
    } finally {
      setSavingId(null);
    }
  }

  async function toggleServiceStatus(service: ContractedService) {
    const next = service.status === "ATIVO" ? "PAUSADO" : "ATIVO";
    setSavingId(service.id);
    try {
      await updateContractedService(service.id, servicePayload(service, next));
      toast.success(
        next === "ATIVO" ? "Serviço reativado." : "Serviço pausado."
      );
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível atualizar o serviço.").message
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Serviços e despesas
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            Contas fixas da D3TEC, como VPS, domínios e softwares, e os
            lançamentos de cada mês.
          </p>
        </div>
        {canManage && (
          <div className="flex flex-wrap gap-2 sm:shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setExpenseModal({ expense: null })}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Receipt className="size-4" />
              Nova despesa
            </Button>
            <Button
              type="button"
              onClick={() => setServiceModal({ service: null })}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              <Plus className="size-4" />
              Novo serviço
            </Button>
          </div>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Serviços e despesas"
        className="mb-4 flex flex-wrap gap-1 border-b border-brand-blue-100 dark:border-admin-border"
      >
        {(
          [
            { id: "visao", label: "Visão geral", count: null },
            { id: "despesas", label: "Despesas do mês", count: expenses.length },
            {
              id: "servicos",
              label: "Serviços contratados",
              count: services.length,
            },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors",
              tab === item.id
                ? "border-brand-blue text-brand-950 dark:border-brand-violet dark:text-white"
                : "border-transparent text-brand-950/60 hover:text-brand-950 dark:text-white/60 dark:hover:text-white"
            )}
          >
            {item.label}
            {item.count !== null && (
              <span className="rounded-full bg-brand-blue-50 px-2 py-0.5 text-[10px] font-bold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "visao" ? (
        <ExpenseOverview
          ano={ano}
          summary={summary}
          loading={loadingSummary}
          error={errorSummary}
          canManage={canManage}
          onAnoChange={setAno}
          onRetry={() => setReload((token) => token + 1)}
          onNewExpense={() => setExpenseModal({ expense: null })}
          onNewService={() => setServiceModal({ service: null })}
          onVerDespesas={() => setTab("despesas")}
          onVerServicos={() => setTab("servicos")}
        />
      ) : tab === "despesas" ? (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-950/65 dark:text-white/65">
            <span>
              Pago no mês{" "}
              <strong className="text-emerald-700 dark:text-emerald-300">
                {formatCurrency(monthTotals.pago)}
              </strong>
            </span>
            <span>
              Em aberto{" "}
              <strong className="text-amber-700 dark:text-amber-300">
                {formatCurrency(monthTotals.aberto)}
              </strong>
            </span>
            {monthTotals.atrasadas.length > 0 && (
              <span className="text-red-600 dark:text-red-300">
                {monthTotals.atrasadas.length} atrasada
                {monthTotals.atrasadas.length === 1 ? "" : "s"} ·{" "}
                {formatCurrency(
                  monthTotals.atrasadas.reduce(
                    (sum, item) => sum + item.valor,
                    0
                  )
                )}
              </span>
            )}
          </div>
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
              <Input
                value={expenseSearch}
                onChange={(event) => setExpenseSearch(event.target.value)}
                placeholder="Buscar despesa ou serviço"
                className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
              />
            </div>
            <Input
              type="month"
              value={mes}
              onChange={(event) => setMes(event.target.value)}
              aria-label="Filtrar por mês"
              className="h-11 rounded-admin border-brand-blue-100 bg-white px-3 text-brand-950 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
            />
            <select
              value={expenseStatus}
              onChange={(event) =>
                setExpenseStatus(event.target.value as ExpenseStatusFilter)
              }
              aria-label="Filtrar por status"
              className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
            >
              <option value="">Todos os status</option>
              <option value="PENDENTE">Pendentes</option>
              <option value="PAGO">Pagas</option>
              <option value="ATRASADAS">Atrasadas</option>
            </select>
            <select
              value={expenseCategory}
              onChange={(event) =>
                setExpenseCategory(event.target.value as ServiceCategory | "")
              }
              aria-label="Filtrar por categoria"
              className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
            >
              <option value="">Todas as categorias</option>
              {Object.entries(serviceCategories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="min-h-[220px] space-y-2">
            {loadingExpenses ? (
              <div className="space-y-2" aria-busy="true">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-20 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
                  />
                ))}
              </div>
            ) : errorExpenses ? (
              <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
                <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                  Não foi possível carregar as despesas
                </p>
                <button
                  type="button"
                  onClick={() => setReload((token) => token + 1)}
                  className="mt-4 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
                >
                  <RefreshCw className="size-4" />
                  Tentar novamente
                </button>
              </div>
            ) : filteredExpenses.length === 0 ? (
              <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-10 text-center dark:border-admin-border dark:bg-admin-surface/60">
                <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                  <Receipt className="size-6" />
                </span>
                <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
                  Nenhuma despesa no período
                </p>
                <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
                  Gere as despesas de um serviço ou cadastre uma despesa avulsa.
                </p>
                {canManage && (
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setExpenseModal({ expense: null })}
                      className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                    >
                      <Receipt className="size-4" />
                      Nova despesa
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setTab("servicos")}
                      className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                    >
                      <Server className="size-4" />
                      Ver serviços
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              filteredExpenses.map((expense) => (
                <article
                  key={expense.id}
                  className="rounded-admin border border-brand-blue-100 bg-white p-3.5 shadow-card dark:border-admin-border dark:bg-admin-surface"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-brand-950 dark:text-white">
                          {expense.descricao}
                        </span>
                        <span
                          className={cn(
                            "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                            expense.status === "PAGO"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
                              : expense.atrasada
                                ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
                                : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
                          )}
                        >
                          {expense.status === "PAGO"
                            ? expenseStatuses.PAGO
                            : expense.atrasada
                              ? "Atrasada"
                              : expenseStatuses.PENDENTE}
                        </span>
                        <span className="text-xs text-brand-950/60 dark:text-white/60">
                          {serviceCategories[expense.categoria]}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
                        {expense.serviceNome
                          ? `${expense.serviceNome}${
                              expense.fornecedor
                                ? ` · ${expense.fornecedor}`
                                : ""
                            } · `
                          : "Avulsa · "}
                        vence {fmtDate(expense.vencimento)} ·{" "}
                        <strong className="text-brand-950 dark:text-white">
                          {formatCurrency(expense.valor)}
                        </strong>
                        {expense.pagoEm
                          ? ` · pago em ${fmtDate(expense.pagoEm)}`
                          : ""}
                        {expense.anotacao ? ` · ${expense.anotacao}` : ""}
                      </p>
                    </div>

                    {canManage && (
                      <div className="flex shrink-0 items-center gap-1">
                        {expense.status !== "PAGO" && (
                          <button
                            type="button"
                            onClick={() => void markPaid(expense)}
                            disabled={savingId === expense.id}
                            className="rounded-admin border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:border-emerald-500/40 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                          >
                            {savingId === expense.id
                              ? "Salvando..."
                              : "Marcar paga"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpenseModal({ expense })}
                          className="rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                        >
                          Editar
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
              <Input
                value={serviceSearch}
                onChange={(event) => setServiceSearch(event.target.value)}
                placeholder="Buscar serviço, fornecedor ou responsável"
                className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
              />
            </div>
            <select
              value={serviceStatus}
              onChange={(event) =>
                setServiceStatus(
                  event.target.value as ContractedServiceStatus | ""
                )
              }
              aria-label="Filtrar serviços por status"
              className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
            >
              <option value="">Todos os status</option>
              {Object.entries(contractedServiceStatuses).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={serviceCategory}
              onChange={(event) =>
                setServiceCategory(event.target.value as ServiceCategory | "")
              }
              aria-label="Filtrar serviços por categoria"
              className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
            >
              <option value="">Todas as categorias</option>
              {Object.entries(serviceCategories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="min-h-[220px] space-y-2">
            {loadingServices ? (
              <div className="space-y-2" aria-busy="true">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-24 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
                  />
                ))}
              </div>
            ) : errorServices ? (
              <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
                <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                  Não foi possível carregar os serviços
                </p>
                <button
                  type="button"
                  onClick={() => setReload((token) => token + 1)}
                  className="mt-4 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
                >
                  <RefreshCw className="size-4" />
                  Tentar novamente
                </button>
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-10 text-center dark:border-admin-border dark:bg-admin-surface/60">
                <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                  <Server className="size-6" />
                </span>
                <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
                  Nenhum serviço contratado
                </p>
                <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
                  Cadastre o primeiro serviço fixo, como VPS ou domínio.
                </p>
                {canManage && (
                  <Button
                    type="button"
                    onClick={() => setServiceModal({ service: null })}
                    className="mt-5 bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                  >
                    <Plus className="size-4" />
                    Novo serviço
                  </Button>
                )}
              </div>
            ) : (
              filteredServices.map((service) => (
                <article
                  key={service.id}
                  className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-base font-semibold text-brand-950 dark:text-white">
                          {service.nome}
                        </span>
                        <span
                          className={cn(
                            "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                            serviceStatusBadge[service.status]
                          )}
                        >
                          {contractedServiceStatuses[service.status]}
                        </span>
                        <span className="text-xs text-brand-950/60 dark:text-white/60">
                          {serviceCategories[service.categoria]}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
                        {service.fornecedor
                          ? `${service.fornecedor} · `
                          : ""}
                        <strong className="text-brand-950 dark:text-white">
                          {formatCurrency(service.valor)}
                        </strong>{" "}
                        / {serviceBillingCycles[service.periodicidade].toLowerCase()} ·
                        próximo vencimento {fmtDate(service.proximoVencimento)}
                      </p>
                      <p className="mt-0.5 text-xs text-brand-950/55 dark:text-white/55">
                        {service.responsavel
                          ? `Responsável: ${service.responsavel}`
                          : "Sem responsável definido"}
                        {service.formaPagamento
                          ? ` · ${expensePaymentMethods[service.formaPagamento]}`
                          : ""}
                        {service.descricao ? ` · ${service.descricao}` : ""}
                      </p>
                    </div>

                    {canManage && (
                      <div className="flex shrink-0 flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setServiceModal({ service })}
                          className="rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                        >
                          Editar
                        </button>
                        {service.status === "ATIVO" && (
                          <button
                            type="button"
                            onClick={() => setGenerateTarget(service)}
                            className="inline-flex items-center gap-1 rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                          >
                            <CalendarClock className="size-3.5" />
                            Gerar despesas
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void toggleServiceStatus(service)}
                          disabled={savingId === service.id}
                          className="inline-flex items-center gap-1 rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-950/70 hover:bg-brand-blue-50 disabled:opacity-50 dark:text-white/70 dark:hover:bg-admin-surface-hover"
                        >
                          {service.status === "ATIVO" ? (
                            <>
                              <Pause className="size-3.5" />
                              Pausar
                            </>
                          ) : (
                            <>
                              <Play className="size-3.5" />
                              Reativar
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {service.status !== "ATIVO" && (
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                      <AlertTriangle className="size-3.5" />
                      Serviço {contractedServiceStatuses[service.status].toLowerCase()}:
                      não gera novas despesas.
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </>
      )}

      {serviceModal && (
        <ServiceFormModal
          service={serviceModal.service}
          onClose={() => setServiceModal(null)}
          onSaved={(options?: ServiceSavedOptions) => {
            if (options?.tab) setTab(options.tab);
            if (options?.mes) setMes(options.mes);
            setReload((token) => token + 1);
          }}
        />
      )}

      {expenseModal && (
        <ExpenseFormModal
          expense={expenseModal.expense}
          services={services}
          onClose={() => setExpenseModal(null)}
          onSaved={(options?: ExpenseSavedOptions) => {
            if (options?.tab) setTab(options.tab);
            if (options?.mes) setMes(options.mes);
            setReload((token) => token + 1);
          }}
        />
      )}

      {generateTarget && (
        <GenerateExpensesModal
          service={generateTarget}
          onClose={() => setGenerateTarget(null)}
          onGenerated={() => setReload((token) => token + 1)}
        />
      )}

      {(loadingServices || loadingExpenses || loadingSummary) &&
        !services.length &&
        !expenses.length && !summary && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-brand-950 px-4 py-2 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-brand-950">
          <Loader2 className="mr-1.5 inline size-3.5 animate-spin" />
          Carregando...
        </div>
      )}

      <p className="mt-6 flex items-center gap-1.5 text-[11px] text-brand-950/45 dark:text-white/45">
        <Wallet className="size-3.5" />
        Os valores são copiados para cada despesa no momento da geração. Mudanças
        posteriores no serviço não alteram meses já lançados.
      </p>
    </div>
  );
}
