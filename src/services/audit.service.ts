import { http } from "./api";

export type AuditLog = {
  id: string;
  usuarioId?: number;
  usuarioEmail: string;
  acao: string;
  entidade?: string;
  entidadeId?: string;
  requestId?: string;
  dadosAntes?: string;
  dadosDepois?: string;
  detalhes?: string;
  ipOrigem?: string;
  criadoEm: string;
};

export type AuditLogSummary = Omit<AuditLog, "dadosAntes" | "dadosDepois">;

export type AuditPage = {
  content: AuditLogSummary[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
};

export type AuditFilters = {
  usuarioEmail?: string;
  requestId?: string;
  acao?: string;
  entidade?: string;
  dataInicio?: string;
  dataFim?: string;
  somenteErros?: boolean;
  page?: number;
  size?: number;
};

export async function getAuditLogs(filters: AuditFilters = {}) {
  const params: Record<string, string | number | boolean> = {
    page: filters.page ?? 0,
    size: filters.size ?? 20,
  };

  if (filters.usuarioEmail?.trim()) {
    params.usuarioEmail = filters.usuarioEmail.trim();
  }
  if (filters.requestId?.trim()) {
    params.requestId = filters.requestId.trim();
  }
  if (filters.acao?.trim()) {
    params.acao = filters.acao.trim();
  }
  if (filters.entidade?.trim()) {
    params.entidade = filters.entidade.trim();
  }
  if (filters.dataInicio) {
    params.dataInicio = filters.dataInicio;
  }
  if (filters.dataFim) {
    params.dataFim = filters.dataFim;
  }
  if (filters.somenteErros) {
    params.somenteErros = true;
  }

  const res = await http.get<AuditPage>("/admin/auditoria", { params });
  return res.data;
}

export async function getAuditLog(id: string) {
  const res = await http.get<AuditLog>(`/admin/auditoria/${id}`);
  return res.data;
}
