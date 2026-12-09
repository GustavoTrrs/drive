import { http } from "./api";

export const contractTypes = {
  DESENVOLVIMENTO: "Desenvolvimento",
  MANUTENCAO: "Manutenção",
  HOSPEDAGEM: "Hospedagem",
  SUPORTE: "Suporte",
  OUTRO: "Outro",
} as const;

export const contractPaymentForms = {
  A_VISTA: "À vista",
  PARCELADO: "Parcelado",
  MENSAL: "Mensal",
  ANUAL: "Anual",
} as const;

export const contractStatuses = {
  ATIVO: "Ativo",
  ENCERRADO: "Encerrado",
  CANCELADO: "Cancelado",
} as const;

export const contractFinancialStatuses = {
  A_FATURAR: "A faturar",
  FATURADO: "Faturado",
  RECEBIDO: "Recebido",
  ATRASADO: "Atrasado",
} as const;

export type ContractType = keyof typeof contractTypes;
export type ContractPaymentForm = keyof typeof contractPaymentForms;
export type ContractStatus = keyof typeof contractStatuses;
export type ContractFinancialStatus = keyof typeof contractFinancialStatuses;

export type Contract = {
  id: number;
  projectId: number | null;
  projectNome: string | null;
  clientId: number | null;
  clientNome: string | null;
  tipo: ContractType;
  descricao: string;
  valor: number;
  formaPagamento: ContractPaymentForm;
  parcelas: number | null;
  inicio: string | null;
  fim: string | null;
  status: ContractStatus;
  statusFinanceiro: ContractFinancialStatus;
  createdAt: string;
  updatedAt: string | null;
};

export type ContractPayload = {
  projectId: number;
  tipo: ContractType;
  descricao: string;
  valor: number;
  formaPagamento: ContractPaymentForm;
  parcelas: number | null;
  inicio: string | null;
  fim: string | null;
  status: ContractStatus;
  statusFinanceiro: ContractFinancialStatus;
};

export type ContractFilters = {
  projetoId?: number | "";
  clienteId?: number | "";
  status?: ContractStatus | "";
  statusFinanceiro?: ContractFinancialStatus | "";
  busca?: string;
};

export async function getContracts(filters: ContractFilters = {}) {
  const params: Record<string, string | number> = {};
  if (filters.projetoId) params.projetoId = filters.projetoId;
  if (filters.clienteId) params.clienteId = filters.clienteId;
  if (filters.status) params.status = filters.status;
  if (filters.statusFinanceiro) params.statusFinanceiro = filters.statusFinanceiro;
  if (filters.busca?.trim()) params.busca = filters.busca.trim();

  const res = await http.get<Contract[]>("/admin/contracts", { params });
  return res.data;
}

export async function getContract(id: number) {
  const res = await http.get<Contract>(`/admin/contracts/${id}`);
  return res.data;
}

export async function getProjectContracts(projectId: number) {
  const res = await http.get<Contract[]>(`/admin/projects/${projectId}/contracts`);
  return res.data;
}

export async function createContract(payload: ContractPayload) {
  const res = await http.post<Contract>("/admin/contracts", payload);
  return res.data;
}

export async function updateContract(id: number, payload: ContractPayload) {
  const res = await http.put<Contract>(`/admin/contracts/${id}`, payload);
  return res.data;
}

export async function renewContract(id: number) {
  const res = await http.post<Contract>(`/admin/contracts/${id}/renew`);
  return res.data;
}

export async function deleteContract(id: number) {
  await http.delete(`/admin/contracts/${id}`);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value ?? 0);
}
