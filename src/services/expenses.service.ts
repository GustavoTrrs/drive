import { http } from "./api";

export const serviceCategories = {
  INFRAESTRUTURA: "Infraestrutura (VPS, nuvem)",
  DOMINIO: "Domínio",
  SOFTWARE: "Software",
  CONTABILIDADE: "Contabilidade",
  MARKETING: "Marketing",
  EQUIPAMENTO: "Equipamento",
  OUTRO: "Outro",
} as const;

export const serviceBillingCycles = {
  MENSAL: "Mensal",
  ANUAL: "Anual",
} as const;

export const contractedServiceStatuses = {
  ATIVO: "Ativo",
  PAUSADO: "Pausado",
  CANCELADO: "Cancelado",
} as const;

export const expenseStatuses = {
  PENDENTE: "Pendente",
  PAGO: "Pago",
} as const;

export const expensePaymentMethods = {
  PIX: "Pix",
  BOLETO: "Boleto",
  CARTAO_CREDITO: "Cartão de crédito",
  DEBITO: "Débito",
  TRANSFERENCIA: "Transferência",
  OUTRO: "Outro",
} as const;

export type ServiceCategory = keyof typeof serviceCategories;
export type ServiceBillingCycle = keyof typeof serviceBillingCycles;
export type ContractedServiceStatus = keyof typeof contractedServiceStatuses;
export type ExpenseStatus = keyof typeof expenseStatuses;
export type ExpensePaymentMethod = keyof typeof expensePaymentMethods;

export type ContractedService = {
  id: number;
  nome: string;
  fornecedor: string | null;
  categoria: ServiceCategory;
  descricao: string | null;
  valor: number;
  periodicidade: ServiceBillingCycle;
  proximoVencimento: string;
  formaPagamento: ExpensePaymentMethod | null;
  responsavel: string | null;
  status: ContractedServiceStatus;
  observacoes: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type ContractedServicePayload = {
  nome: string;
  fornecedor: string;
  categoria: ServiceCategory;
  descricao: string;
  valor: number;
  periodicidade: ServiceBillingCycle;
  proximoVencimento: string;
  formaPagamento: ExpensePaymentMethod | null;
  responsavel: string;
  status: ContractedServiceStatus;
  observacoes: string;
};

export type ServiceExpense = {
  id: number;
  serviceId: number | null;
  serviceNome: string | null;
  fornecedor: string | null;
  descricao: string;
  categoria: ServiceCategory;
  competencia: string;
  vencimento: string;
  valor: number;
  status: ExpenseStatus;
  pagoEm: string | null;
  formaPagamento: ExpensePaymentMethod | null;
  anotacao: string | null;
  atrasada: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type ServiceExpensePayload = {
  serviceId: number | null;
  descricao: string;
  categoria: ServiceCategory;
  vencimento: string;
  valor: number;
  status: ExpenseStatus;
  pagoEm: string | null;
  formaPagamento: ExpensePaymentMethod | null;
  anotacao: string;
};

export type GenerateServiceExpensesResponse = {
  criadas: number;
  ignoradas: number;
  proximoVencimento: string;
};

export type ExpenseSummaryMonth = {
  mes: number;
  pago: number;
  aberto: number;
  atrasado: number;
  total: number;
  quantidade: number;
};

export type ExpenseSummaryTotals = {
  pago: number;
  aberto: number;
  atrasado: number;
  total: number;
  quantidade: number;
};

export type ExpenseSummaryServices = {
  ativos: number;
  pausados: number;
  cancelados: number;
  custoMensal: number;
  custoAnual: number;
  custoMensalEquivalente: number;
  custoAnualEquivalente: number;
};

export type ExpenseSummaryCategory = ExpenseSummaryTotals & {
  categoria: ServiceCategory;
};

export type ExpenseSummaryYear = ExpenseSummaryTotals & {
  ano: number;
};

export type ExpenseSummary = {
  ano: number;
  meses: ExpenseSummaryMonth[];
  totais: ExpenseSummaryTotals;
  servicos: ExpenseSummaryServices;
  categorias: ExpenseSummaryCategory[];
  anos: ExpenseSummaryYear[];
};

export type ContractedServiceFilters = {
  status?: ContractedServiceStatus | "";
  categoria?: ServiceCategory | "";
  busca?: string;
};

export type ServiceExpenseFilters = {
  status?: ExpenseStatus | "";
  categoria?: ServiceCategory | "";
  serviceId?: number | "";
  mes?: string;
  busca?: string;
};

export async function getContractedServices(
  filters: ContractedServiceFilters = {}
) {
  const params: Record<string, string> = {};
  if (filters.status) params.status = filters.status;
  if (filters.categoria) params.categoria = filters.categoria;
  if (filters.busca?.trim()) params.busca = filters.busca.trim();

  const res = await http.get<ContractedService[]>(
    "/admin/contracted-services",
    { params }
  );
  return res.data;
}

export async function createContractedService(
  payload: ContractedServicePayload
) {
  const res = await http.post<ContractedService>(
    "/admin/contracted-services",
    payload
  );
  return res.data;
}

export async function updateContractedService(
  id: number,
  payload: ContractedServicePayload
) {
  const res = await http.put<ContractedService>(
    `/admin/contracted-services/${id}`,
    payload
  );
  return res.data;
}

export async function deleteContractedService(id: number) {
  await http.delete(`/admin/contracted-services/${id}`);
}

export async function generateServiceExpenses(
  id: number,
  quantidade: number
) {
  const res = await http.post<GenerateServiceExpensesResponse>(
    `/admin/contracted-services/${id}/expenses/generate`,
    { quantidade }
  );
  return res.data;
}

export async function getServiceExpenses(filters: ServiceExpenseFilters = {}) {
  const params: Record<string, string | number> = {};
  if (filters.status) params.status = filters.status;
  if (filters.categoria) params.categoria = filters.categoria;
  if (filters.serviceId) params.serviceId = filters.serviceId;
  if (filters.mes) params.mes = filters.mes;
  if (filters.busca?.trim()) params.busca = filters.busca.trim();

  const res = await http.get<ServiceExpense[]>("/admin/expenses", { params });
  return res.data;
}

export async function createServiceExpense(payload: ServiceExpensePayload) {
  const res = await http.post<ServiceExpense>("/admin/expenses", payload);
  return res.data;
}

export async function updateServiceExpense(
  id: number,
  payload: ServiceExpensePayload
) {
  const res = await http.put<ServiceExpense>(`/admin/expenses/${id}`, payload);
  return res.data;
}

export async function deleteServiceExpense(id: number) {
  await http.delete(`/admin/expenses/${id}`);
}

export async function getExpenseSummary(ano: number) {
  const res = await http.get<ExpenseSummary>("/admin/expenses/summary", {
    params: { ano },
  });
  return res.data;
}

export function monthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}
