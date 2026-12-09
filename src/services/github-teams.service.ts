import { http } from "./api";
import type { PageResponse } from "./gamification.service";

export type GithubTeamSummary = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  privacy: string;
  parentId: number | null;
  parentName: string | null;
  membersCount: number;
  reposCount: number;
  syncedAt: string | null;
  syncError: string | null;
};

export type GithubTeamMember = {
  githubLogin: string;
  memberId: number | null;
  memberName: string | null;
  role: "member" | "maintainer";
  syncedAt: string | null;
};

export type GithubTeamRepo = {
  repoFullName: string;
  permission: "pull" | "triage" | "push" | "maintain" | "admin";
  syncedAt: string | null;
};

export type GithubTeamDetail = {
  team: GithubTeamSummary;
  members: GithubTeamMember[];
  repos: GithubTeamRepo[];
};

export type GithubTeamMemberOption = {
  id: number;
  nome: string;
  email: string;
};

export type GithubOrgRepo = {
  fullName: string;
  privateRepo: boolean;
};

export type GithubTeamPayload = {
  name: string;
  description?: string | null;
  privacy?: string;
};

export type GithubTeamMemberPayload = {
  githubLogin: string;
  role: "member" | "maintainer";
};

export type GithubTeamRepoPayload = {
  repoFullName: string;
  permission: GithubTeamRepo["permission"];
};

export type GithubTeamsSyncResult = {
  tokenConfigurado: boolean;
  org: string;
  times: number;
  erro: string | null;
};

const base = "/admin/github/teams";

export async function getGithubTeams(params: {
  busca?: string;
  page?: number;
  size?: number;
}) {
  return (
    await http.get<PageResponse<GithubTeamDetail>>(base, {
      params: {
        busca: params.busca?.trim() || undefined,
        page: params.page ?? 0,
        size: params.size ?? 20,
      },
    })
  ).data;
}

export async function getGithubTeam(id: number) {
  return (await http.get<GithubTeamDetail>(`${base}/${id}`)).data;
}

export async function getGithubTeamMemberOptions() {
  return (await http.get<GithubTeamMemberOption[]>(`${base}/member-options`)).data;
}

export async function linkGithubTeamMember(
  teamId: number,
  login: string,
  memberId: number | null
) {
  return (
    await http.put<GithubTeamDetail>(
      `${base}/${teamId}/members/${encodeURIComponent(login)}/member`,
      { memberId }
    )
  ).data;
}

export async function syncGithubTeams() {
  return (await http.post<GithubTeamsSyncResult>(`${base}/sync`)).data;
}

export async function createGithubTeam(payload: GithubTeamPayload) {
  return (await http.post<GithubTeamDetail>(base, payload)).data;
}

export async function updateGithubTeam(id: number, payload: GithubTeamPayload) {
  return (await http.patch<GithubTeamDetail>(`${base}/${id}`, payload)).data;
}

export async function deleteGithubTeam(id: number) {
  await http.delete(`${base}/${id}`);
}

export async function addGithubTeamMember(
  teamId: number,
  payload: GithubTeamMemberPayload
) {
  return (await http.put<GithubTeamDetail>(`${base}/${teamId}/members`, payload))
    .data;
}

export async function removeGithubTeamMember(teamId: number, login: string) {
  return (
    await http.delete<GithubTeamDetail>(
      `${base}/${teamId}/members/${encodeURIComponent(login)}`
    )
  ).data;
}

export async function setGithubTeamRepo(
  teamId: number,
  payload: GithubTeamRepoPayload
) {
  return (await http.put<GithubTeamDetail>(`${base}/${teamId}/repos`, payload))
    .data;
}

export async function removeGithubTeamRepo(teamId: number, repo: string) {
  return (
    await http.delete<GithubTeamDetail>(`${base}/${teamId}/repos`, {
      params: { repo },
    })
  ).data;
}

export async function getGithubOrgRepos() {
  return (await http.get<GithubOrgRepo[]>(`${base}/org-repos`)).data;
}
