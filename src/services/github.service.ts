import { http } from "./api";
import type { TaskPayload, TeamTask } from "./tasks.service";

export type GithubPullRequest = {
  id: number;
  repo: string;
  numero: number;
  titulo: string;
  autorLogin: string | null;
  membroId: number | null;
  membroNome: string | null;
  estado: "open" | "closed";
  merged: boolean;
  rascunho: boolean;
  mergedEm: string | null;
  atualizadoEm: string | null;
  url: string | null;
  tarefaId: number | null;
  pontuadoEm: string | null;
};

export type GithubSyncRepo = {
  repo: string;
  diretoriaId: number | null;
  diretoriaNome: string | null;
  sincronizadoEm: string | null;
  erro: string | null;
};

export type GithubSyncStatus = {
  tokenConfigurado: boolean;
  repos: GithubSyncRepo[];
};

export type GithubSyncResult = {
  tokenConfigurado: boolean;
  repos: Array<{ repo: string; pullRequests: number; erro: string | null }>;
};

export type PageResponse<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type GithubIssue = {
  id: number;
  repo: string;
  numero: number;
  titulo: string;
  autorLogin: string | null;
  estado: "open" | "closed";
  labels: string[];
  assignees: string[];
  body: string | null;
  url: string | null;
  atualizadoEm: string | null;
  fechadoEm: string | null;
  tarefaId: number | null;
  importIgnored: boolean;
};

export type GithubIssueStatusFilter = "ABERTA" | "FECHADA";

export type GithubIssueSyncResult = {
  tokenConfigurado: boolean;
  repos: Array<{ repo: string; issues: number; erro: string | null }>;
};

export type GithubIssueCounts = {
  abertas: number;
  fechadas: number;
};

export type GithubStatusFilter = "ABERTA" | "MERGED" | "FECHADA";
export type GithubLinkFilter = "VINCULADO" | "NAO_VINCULADO";
export type GithubTaskFilter = "COM_TAREFA" | "SEM_TAREFA";

export async function getGithubPullRequests(params: {
  situacao?: GithubStatusFilter | "";
  repo?: string;
  diretoriaId?: number | null;
  memberId?: number | null;
  vinculo?: GithubLinkFilter | "";
  tarefa?: GithubTaskFilter | "";
  busca?: string;
  page?: number;
  size?: number;
}) {
  const res = await http.get<PageResponse<GithubPullRequest>>(
    "/admin/tasks/pull-requests",
    {
      params: {
        situacao: params.situacao || undefined,
        repo: params.repo || undefined,
        diretoriaId: params.diretoriaId,
        memberId: params.memberId,
        vinculo: params.vinculo || undefined,
        tarefa: params.tarefa || undefined,
        busca: params.busca?.trim() || undefined,
        page: params.page ?? 0,
        size: params.size ?? 20,
      },
    }
  );
  return res.data;
}

export async function getGithubSyncStatus() {
  const res = await http.get<GithubSyncStatus>("/admin/tasks/pull-requests/repos");
  return res.data;
}

export async function syncGithubPullRequests() {
  const res = await http.post<GithubSyncResult>("/admin/tasks/pull-requests/sync");
  return res.data;
}

export async function linkGithubMember(pullRequestId: number, memberId: number) {
  const res = await http.post<GithubPullRequest>(
    `/admin/tasks/pull-requests/${pullRequestId}/member`,
    { memberId }
  );
  return res.data;
}

export async function createTaskFromPullRequest(
  pullRequestId: number,
  payload: TaskPayload
) {
  const res = await http.post<TeamTask>(
    `/admin/tasks/pull-requests/${pullRequestId}/task`,
    payload
  );
  return res.data;
}

export async function getPullRequestTasks(pullRequestId: number) {
  const res = await http.get<TeamTask[]>(
    `/admin/tasks/pull-requests/${pullRequestId}/tasks`
  );
  return res.data;
}

export async function linkTaskToPullRequest(
  pullRequestId: number,
  taskId: number
) {
  const res = await http.put<GithubPullRequest>(
    `/admin/tasks/pull-requests/${pullRequestId}/task`,
    { taskId }
  );
  return res.data;
}

export async function getGithubIssues(params: {
  situacao?: GithubIssueStatusFilter | "";
  repo?: string;
  diretoriaId?: number | null;
  memberId?: number | null;
  busca?: string;
  page?: number;
  size?: number;
}) {
  const res = await http.get<PageResponse<GithubIssue>>("/admin/tasks/issues", {
    params: {
      situacao: params.situacao || undefined,
      repo: params.repo || undefined,
      diretoriaId: params.diretoriaId,
      memberId: params.memberId,
      busca: params.busca?.trim() || undefined,
      page: params.page ?? 0,
      size: params.size ?? 20,
    },
  });
  return res.data;
}

export async function getGithubIssueSyncStatus() {
  const res = await http.get<GithubSyncStatus>("/admin/tasks/issues/repos");
  return res.data;
}

export async function getGithubIssueCounts(params: {
  repo?: string;
  diretoriaId?: number | null;
  memberId?: number | null;
  busca?: string;
}) {
  const res = await http.get<GithubIssueCounts>("/admin/tasks/issues/counts", {
    params: {
      repo: params.repo || undefined,
      diretoriaId: params.diretoriaId,
      memberId: params.memberId,
      busca: params.busca?.trim() || undefined,
    },
  });
  return res.data;
}

export async function syncGithubIssues() {
  const res = await http.post<GithubIssueSyncResult>("/admin/tasks/issues/sync");
  return res.data;
}

export async function createTaskFromIssue(
  issueId: number,
  payload: TaskPayload
) {
  const res = await http.post<TeamTask>(
    `/admin/tasks/issues/${issueId}/task`,
    payload
  );
  return res.data;
}

export async function getIssueTasks(issueId: number) {
  const res = await http.get<TeamTask[]>(
    `/admin/tasks/issues/${issueId}/tasks`
  );
  return res.data;
}

export async function linkTaskToIssue(issueId: number, taskId: number) {
  const res = await http.put<TeamTask>(
    `/admin/tasks/issues/${issueId}/task`,
    { taskId }
  );
  return res.data;
}

export async function reimportIssue(issueId: number) {
  const res = await http.post<TeamTask>(
    `/admin/tasks/issues/${issueId}/reimport`
  );
  return res.data;
}
