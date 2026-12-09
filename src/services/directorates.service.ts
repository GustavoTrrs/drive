import { http } from "./api";
import type { Directorate } from "@/services/members.service";

export type DirectoratePayload = {
  nome: string;
  descricao: string;
  ordem: number;
  ativo: boolean;
  permissions: string[];
};

export type PermissionDefinition = {
  code: string;
  label: string;
  group: string;
  action: "VIEW" | "MANAGE" | string;
};

export async function getPermissionCatalog() {
  return (await http.get<PermissionDefinition[]>("/admin/permissions")).data;
}

export async function getPublicDirectorates() {
  return (await http.get<Directorate[]>("/diretorias")).data;
}

export async function getAllDirectorates() {
  return (await http.get<Directorate[]>("/admin/diretorias")).data;
}

export async function createDirectorate(data: DirectoratePayload) {
  return (await http.post<Directorate>("/admin/diretorias", data)).data;
}

export async function updateDirectorate(id: number, data: DirectoratePayload) {
  return (await http.put<Directorate>(`/admin/diretorias/${id}`, data)).data;
}

export async function deleteDirectorate(id: number) {
  await http.delete(`/admin/diretorias/${id}`);
}

export type DirectorateMemberRole = "MEMBRO" | "DIRETOR";

export type DirectorateMember = {
  memberId: number;
  nome: string;
  email: string;
  papel: DirectorateMemberRole;
};

export async function getDirectorateMembers(id: number) {
  return (await http.get<DirectorateMember[]>(`/admin/diretorias/${id}/members`))
    .data;
}

export async function updateDirectorateMembers(
  id: number,
  members: Array<{ memberId: number; papel: DirectorateMemberRole }>
) {
  await http.put(`/admin/diretorias/${id}/members`, { members });
}
