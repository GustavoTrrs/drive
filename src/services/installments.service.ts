import { http } from "./api";

export const installmentStatuses = {
  PENDENTE: "Pendente",
  PAGO: "Pago",
  ATRASADO: "Atrasado",
} as const;

export type InstallmentStatus = keyof typeof installmentStatuses;

export type Installment = {
  id: number;
  contractId: number | null;
  projectId: number | null;
  projectNome: string | null;
  clientNome: string | null;
  clientEmail: string | null;
  numero: number;
  competencia: string;
  vencimento: string;
  valor: number;
  status: InstallmentStatus;
  pagoEm: string | null;
  anotacao: string | null;
  atrasada: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type InstallmentUpdatePayload = {
  valor: number;
  vencimento: string;
  status: InstallmentStatus;
  pagoEm: string | null;
  anotacao: string;
};

export type GenerateInstallmentsPayload = {
  quantidade: number;
  primeiroVencimento: string;
  valor?: number | null;
};

export type InstallmentFilters = {
  status?: InstallmentStatus | "";
  clienteId?: number | "";
  projetoId?: number | "";
  mes?: string;
};

export async function getInstallments(filters: InstallmentFilters = {}) {
  const params: Record<string, string | number> = {};
  if (filters.status) params.status = filters.status;
  if (filters.clienteId) params.clienteId = filters.clienteId;
  if (filters.projetoId) params.projetoId = filters.projetoId;
  if (filters.mes) params.mes = filters.mes;

  const res = await http.get<Installment[]>("/admin/installments", { params });
  return res.data;
}

export async function getContractInstallments(contractId: number) {
  const res = await http.get<Installment[]>(
    `/admin/contracts/${contractId}/installments`
  );
  return res.data;
}

export async function generateInstallments(
  contractId: number,
  payload: GenerateInstallmentsPayload
) {
  const res = await http.post<Installment[]>(
    `/admin/contracts/${contractId}/installments/generate`,
    payload
  );
  return res.data;
}

export async function updateInstallment(id: number, payload: InstallmentUpdatePayload) {
  const res = await http.put<Installment>(`/admin/installments/${id}`, payload);
  return res.data;
}

export async function refreshOverdueInstallments() {
  const res = await http.post<{ atualizadas: number }>("/admin/installments/refresh-overdue");
  return res.data;
}

export async function deleteInstallment(id: number) {
  await http.delete(`/admin/installments/${id}`);
}

export function monthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}
