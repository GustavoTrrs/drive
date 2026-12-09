import { http } from "./api";

export const projectStatuses = {
  PLANEJAMENTO: "Planejamento",
  EM_ANDAMENTO: "Em andamento",
  PAUSADO: "Pausado",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
} as const;

export type ProjectStatus = keyof typeof projectStatuses;

export type ProjectMember = {
  memberId: number;
  nome: string;
  email: string;
  fotoPerfil: string | null;
};

export type ProjectSummary = {
  id: number;
  nome: string;
  clientId: number | null;
  clientNome: string | null;
  status: ProjectStatus;
  prazo: string | null;
  entrega: string | null;
  cor: string | null;
  responsavelNome: string | null;
  membros: ProjectMember[];
  atrasado: boolean;
};

export type ProjectListResponse = {
  emAndamento: number;
  atrasados: number;
  entreguesNoMes: number;
  items: ProjectSummary[];
};

export type Client = {
  id: number;
  nome: string;
  documento: string | null;
  email: string | null;
  telefone: string | null;
  contato: string | null;
  observacoes: string | null;
  ativo: boolean;
  projectsCount?: number | null;
  activeContractsCount?: number | null;
  openInstallmentsCount?: number | null;
  createdAt: string;
  updatedAt: string | null;
};

export type ClientPayload = {
  nome: string;
  documento?: string;
  email?: string;
  telefone?: string;
  contato?: string;
  observacoes?: string;
  ativo?: boolean;
};

export type Project = {
  id: number;
  nome: string;
  client: Client | null;
  descricao: string;
  status: ProjectStatus;
  diretoriaId: number | null;
  diretoriaNome: string | null;
  responsavelId: number | null;
  responsavelNome: string | null;
  inicio: string | null;
  prazo: string | null;
  entrega: string | null;
  siteUrl: string | null;
  repoUrl: string | null;
  painelUrl: string | null;
  cor: string | null;
  ativo: boolean;
  contratosAtivos: number;
  membros: ProjectMember[];
  createdAt: string;
  updatedAt: string | null;
};

export type ProjectPayload = {
  nome: string;
  clientId: number;
  descricao: string;
  status: ProjectStatus;
  diretoriaId: number | null;
  responsavelId: number | null;
  inicio: string | null;
  prazo: string | null;
  entrega: string | null;
  siteUrl: string;
  repoUrl: string;
  painelUrl: string;
  cor: string;
  memberIds: number[];
};

export type ProjectFilters = {
  status?: ProjectStatus | "";
  clienteId?: number | "";
  busca?: string;
};

export async function getProjects(filters: ProjectFilters = {}) {
  const params: Record<string, string | number> = {};
  if (filters.status) params.status = filters.status;
  if (filters.clienteId) params.clienteId = filters.clienteId;
  if (filters.busca?.trim()) params.busca = filters.busca.trim();

  const res = await http.get<ProjectListResponse>("/admin/projects", { params });
  return res.data;
}

export async function getProject(id: number) {
  const res = await http.get<Project>(`/admin/projects/${id}`);
  return res.data;
}

export async function createProject(payload: ProjectPayload) {
  const res = await http.post<Project>("/admin/projects", payload);
  return res.data;
}

export async function updateProject(id: number, payload: ProjectPayload) {
  const res = await http.put<Project>(`/admin/projects/${id}`, payload);
  return res.data;
}

export async function updateProjectMembers(id: number, memberIds: number[]) {
  const res = await http.put<Project>(`/admin/projects/${id}/members`, memberIds);
  return res.data;
}

export async function deleteProject(id: number) {
  await http.delete(`/admin/projects/${id}`);
}

export async function getProjectMembers() {
  const res = await http.get<ProjectMember[]>("/admin/projects/assignable-members");
  return res.data;
}

export async function getClients() {
  const res = await http.get<Client[]>("/admin/clients");
  return res.data;
}

export async function getClient(id: number) {
  const res = await http.get<Client>(`/admin/clients/${id}`);
  return res.data;
}

export async function updateClient(id: number, payload: ClientPayload) {
  const res = await http.put<Client>(`/admin/clients/${id}`, payload);
  return res.data;
}

export async function deleteClient(id: number) {
  await http.delete(`/admin/clients/${id}`);
}

export async function getProjectClients() {
  const res = await http.get<Array<{ id: number; nome: string }>>(
    "/admin/projects/clients"
  );
  return res.data;
}

export async function createClient(payload: ClientPayload) {
  const res = await http.post<Client>("/admin/clients", payload);
  return res.data;
}
