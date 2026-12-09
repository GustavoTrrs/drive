import { http } from "./api";

export type TaskType = "EMPRESA" | "PROJETOS";

export const taskTypes: Record<TaskType, string> = {
  EMPRESA: "Empresa",
  PROJETOS: "Projetos",
};

export const taskCategories = [
  { value: "PROJECT_DESIGN", label: "Design", path: "Projetos / Design" },
  { value: "PROJECT_BACKEND", label: "Backend", path: "Projetos / Desenvolvimento / Backend" },
  { value: "PROJECT_FRONTEND", label: "Frontend", path: "Projetos / Desenvolvimento / Frontend" },
  { value: "MARKETING", label: "Marketing", path: "Marketing" },
  { value: "COMMERCIAL", label: "Comercial", path: "Comercial" },
] as const;

export type TaskCategory = (typeof taskCategories)[number]["value"];

export const developmentCategories: TaskCategory[] = [
  "PROJECT_BACKEND",
  "PROJECT_FRONTEND",
  "PROJECT_DESIGN",
];

export const companyCategories = taskCategories.filter((category) =>
  ["MARKETING", "COMMERCIAL"].includes(category.value)
);

export const projectCategories = taskCategories.filter((category) =>
  developmentCategories.includes(category.value)
);

export function categoriesForType(tipo: TaskType) {
  return tipo === "EMPRESA" ? companyCategories : projectCategories;
}

export const taskStatuses = {
  TODO: "A fazer",
  IN_PROGRESS: "Em andamento",
  DONE: "Concluída",
} as const;
export type TaskStatus = keyof typeof taskStatuses;

export const taskPriorities = { BAIXA: "Baixa", MEDIA: "Média", ALTA: "Alta" } as const;
export type TaskPriority = keyof typeof taskPriorities;

export const taskColumnCategories = {
  BACKLOG: "Backlog",
  TODO: "A fazer",
  IN_PROGRESS: "Em andamento",
  DONE: "Concluída",
} as const;
export type TaskColumnCategory = keyof typeof taskColumnCategories;

export type TaskPayload = {
  title: string;
  description: string;
  category: TaskCategory;
  tipo: TaskType;
  status: TaskStatus;
  colunaId?: number | null;
  projetoId?: number | null;
  diretoriaId?: number | null;
  prazo?: string | null;
  prioridade?: TaskPriority;
  criarIssueGithub?: boolean;
  repoFullName?: string | null;
  scoringTypeId?: number | null;
};

export type TaskScoringOption = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  basePoints: number;
  active: boolean;
  purpose: "MANUAL" | "TASK_COMPLETION" | "PR_MERGED";
};

export type TaskScoringOptions = {
  defaultId: number | null;
  options: TaskScoringOption[];
};

export type TaskCompletionStatus = "PENDENTE" | "APROVADA" | "RECUSADA" | "CANCELADA";

export type TaskPullRequest = {
  id: number;
  repo: string;
  numero: number;
  titulo: string;
  autorLogin: string | null;
  estado: "open" | "closed";
  merged: boolean;
  url: string | null;
  atualizadoEm: string | null;
};

export type TeamTask = TaskPayload & {
  id: number;
  colunaId: number | null;
  colunaNome: string | null;
  projetoId: number | null;
  projetoNome: string | null;
  diretoriaId: number | null;
  diretoriaNome: string | null;
  repoFullName: string | null;
  prazo: string | null;
  prioridade: TaskPriority;
  ordem: number;
  memberIds: number[];
  createdAt: string;
  updatedAt: string;
  completionStatus: TaskCompletionStatus | null;
  completionRequestedAt: string | null;
  completionReviewNote: string | null;
  githubIssueRequested: boolean;
  githubIssueNumber: number | null;
  githubIssueUrl: string | null;
  githubIssueState: string | null;
  githubIssueSyncedAt: string | null;
  githubIssueWarning: string | null;
  recorrenciaId: number | null;
  recorrente: boolean;
  occurrenceDate: string | null;
  scoringTypeId: number | null;
  scoringTypeName: string | null;
  scoringPoints: number | null;
  autoScoreStatus: TaskAutoScoreStatus | null;
  pullRequests: TaskPullRequest[];
};

export type TaskAutoScoreStatus =
  | "PONTUADO"
  | "PENDENTE"
  | "IGNORADO"
  | "DESATIVADO";

export type TaskCompletionRequest = {
  id: number;
  taskId: number;
  taskTitle: string;
  tipo: TaskType;
  memberId: number | null;
  memberName: string;
  origem: "MEMBRO" | "GITHUB";
  status: TaskCompletionStatus;
  note: string | null;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
  reviewerName: string | null;
};

export type TaskMember = {
  id: number;
  nome: string;
  email: string;
  cargo: string | null;
  fotoPerfil: string | null;
  emProjetos: boolean;
  temGithub: boolean;
};

export type TaskRepo = {
  fullName: string;
  teamName: string | null;
  permission: string | null;
};

export type TaskColumn = {
  id: number;
  nome: string;
  cor: string;
  categoria: TaskColumnCategory;
  ordem: number;
  wipLimit: number | null;
  totalTarefas: number;
  createdAt: string;
  updatedAt: string | null;
};

export type TaskColumnPayload = {
  nome: string;
  cor: string;
  categoria: TaskColumnCategory;
  ordem?: number | null;
  wipLimit?: number | null;
};

export type TaskBoardColumn = {
  id: number;
  nome: string;
  cor: string;
  categoria: TaskColumnCategory;
  ordem: number;
  wipLimit: number | null;
  tasks: TeamTask[];
};

export type TaskBoard = { columns: TaskBoardColumn[] };

export type TaskTypePayload = {
  tipo: TaskType;
  category: TaskCategory;
  diretoriaId?: number | null;
};

export type RecurrenceFrequency = "DAILY" | "WEEKLY" | "MONTHLY";

export const recurrenceFrequencies: Record<RecurrenceFrequency, string> = {
  DAILY: "Diária",
  WEEKLY: "Semanal",
  MONTHLY: "Mensal",
};

export const weekDays = [
  { value: 1, label: "Segunda-feira" },
  { value: 2, label: "Terça-feira" },
  { value: 3, label: "Quarta-feira" },
  { value: 4, label: "Quinta-feira" },
  { value: 5, label: "Sexta-feira" },
  { value: 6, label: "Sábado" },
  { value: 7, label: "Domingo" },
] as const;

export type TaskRecurrence = {
  id: number;
  title: string;
  description: string;
  category: TaskCategory;
  diretoriaId: number;
  diretoriaNome: string;
  prioridade: TaskPriority;
  frequencia: RecurrenceFrequency;
  diaSemana: number | null;
  diaMes: number | null;
  inicio: string;
  colunaId: number | null;
  colunaNome: string | null;
  ativo: boolean;
  proximaGeracao: string;
  memberIds: number[];
  createdAt: string;
  updatedAt: string;
};

export type TaskRecurrencePayload = {
  title: string;
  description: string;
  category: TaskCategory;
  diretoriaId: number;
  prioridade: TaskPriority;
  frequencia: RecurrenceFrequency;
  diaSemana?: number | null;
  diaMes?: number | null;
  inicio: string;
  colunaId?: number | null;
  ativo?: boolean;
  memberIds: number[];
};

export const getTasks = async (params?: {
  tipo?: TaskType;
  diretoriaId?: number | null;
}) =>
  (
    await http.get<TeamTask[]>("/admin/tasks", {
      params: {
        ...(params?.tipo ? { tipo: params.tipo } : {}),
        ...(params?.diretoriaId ? { diretoriaId: params.diretoriaId } : {}),
      },
    })
  ).data;

export const getTaskBoard = async (params?: {
  tipo?: TaskType;
  diretoriaId?: number | null;
  projetoId?: number | null;
}) =>
  (
    await http.get<TaskBoard>("/admin/tasks/board", {
      params: {
        ...(params?.tipo ? { tipo: params.tipo } : {}),
        ...(params?.diretoriaId ? { diretoriaId: params.diretoriaId } : {}),
        ...(params?.projetoId ? { projetoId: params.projetoId } : {}),
      },
    })
  ).data;

export const getTaskMembers = async () =>
  (await http.get<TaskMember[]>("/admin/tasks/assignable-members")).data;
export const getTaskRepos = async () =>
  (await http.get<TaskRepo[]>("/admin/tasks/repos")).data;
export const getTaskById = async (id: number) =>
  (await http.get<TeamTask>(`/admin/tasks/${id}`)).data;
export const createTask = async (data: TaskPayload) =>
  (await http.post<TeamTask>("/admin/tasks", data)).data;
export const updateTask = async (id: number, data: TaskPayload) =>
  (await http.put<TeamTask>(`/admin/tasks/${id}`, data)).data;
export const deleteTask = async (id: number) => {
  await http.delete(`/admin/tasks/${id}`);
};
export const createGithubIssue = async (id: number) =>
  (await http.post<TeamTask>(`/admin/tasks/${id}/github-issue`)).data;
export const moveTask = async (id: number, colunaId: number, ordem?: number | null) =>
  (await http.patch<TeamTask>(`/admin/tasks/${id}/move`, { colunaId, ordem: ordem ?? null })).data;
export const moveTaskType = async (id: number, data: TaskTypePayload) =>
  (await http.patch<TeamTask>(`/admin/tasks/${id}/tipo`, data)).data;
export const assignMember = async (id: number, memberId: number) =>
  (await http.put<TeamTask>(`/admin/tasks/${id}/members/${memberId}`)).data;
export const unassignMember = async (id: number, memberId: number) =>
  (await http.delete<TeamTask>(`/admin/tasks/${id}/members/${memberId}`)).data;

// Tarefas do membro autenticado + fluxo de solicitação de conclusão.
export const getMyTasks = async () => (await http.get<TeamTask[]>("/tasks/mine")).data;

export const requestTaskCompletion = async (id: number, note?: string | null) =>
  (await http.post<TaskCompletionRequest>(`/tasks/mine/${id}/completion`, { note: note ?? null })).data;

export const cancelTaskCompletion = async (id: number) => {
  await http.delete(`/tasks/mine/${id}/completion`);
};

export const getPendingCompletionRequests = async () =>
  (await http.get<TaskCompletionRequest[]>("/admin/tasks/completion-requests")).data;

export const approveTaskCompletion = async (id: number, note?: string | null) =>
  (await http.post<TaskCompletionRequest>(`/admin/tasks/${id}/completion/approve`, { note: note ?? null })).data;

export const rejectTaskCompletion = async (id: number, note?: string | null) =>
  (await http.post<TaskCompletionRequest>(`/admin/tasks/${id}/completion/reject`, { note: note ?? null })).data;

export const getTaskScoringOptions = async () =>
  (await http.get<TaskScoringOptions>("/admin/tasks/scoring-types")).data;

export const getTaskColumns = async () =>
  (await http.get<TaskColumn[]>("/admin/task-columns")).data;
export const createTaskColumn = async (data: TaskColumnPayload) =>
  (await http.post<TaskColumn>("/admin/task-columns", data)).data;
export const updateTaskColumn = async (id: number, data: TaskColumnPayload) =>
  (await http.put<TaskColumn>(`/admin/task-columns/${id}`, data)).data;
export const reorderTaskColumns = async (ids: number[]) =>
  (await http.put<TaskColumn[]>("/admin/task-columns/reorder", { ids })).data;
export const deleteTaskColumn = async (id: number) => {
  await http.delete(`/admin/task-columns/${id}`);
};

// Tarefas fixas da empresa.
export const getTaskRecurrences = async () =>
  (await http.get<TaskRecurrence[]>("/admin/task-recurrences")).data;
export const createTaskRecurrence = async (data: TaskRecurrencePayload) =>
  (await http.post<TaskRecurrence>("/admin/task-recurrences", data)).data;
export const updateTaskRecurrence = async (id: number, data: TaskRecurrencePayload) =>
  (await http.put<TaskRecurrence>(`/admin/task-recurrences/${id}`, data)).data;
export const setTaskRecurrenceActive = async (id: number, ativo: boolean) =>
  (await http.patch<TaskRecurrence>(`/admin/task-recurrences/${id}/ativo`, { ativo })).data;
export const generateTaskRecurrenceNow = async (id: number) =>
  (await http.post<TaskRecurrence>(`/admin/task-recurrences/${id}/gerar`)).data;
export const deleteTaskRecurrence = async (id: number) => {
  await http.delete(`/admin/task-recurrences/${id}`);
};
