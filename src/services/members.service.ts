import { http } from "./api";

export type MemberLinkType =
  | "INSTAGRAM"
  | "LINKEDIN"
  | "GITHUB"
  | "WHATSAPP"
  | "EMAIL"
  | "WEBSITE"
  | "OTHER";

export type MemberLink = {
  id?: number;
  tipo: MemberLinkType;
  label: string;
  url: string;
  exibirNoPerfil: boolean;
};

export type MemberLinkPayload = Omit<MemberLink, "id">;

export type Directorate = {
  id: number;
  nome: string;
  slug: string;
  descricao: string | null;
  ordem: number;
  ativo: boolean;
  permissions?: string[];
};

export type MemberPublicBackend = {
  id: number;
  nome: string;
  cargo: string;
  bio: string | null;
  fotoPerfil: string;
  links: MemberLink[];
  directorias: Directorate[];
};

export type MemberAdminBackend = {
  id: number;
  userId: number;
  nome: string;
  email: string;
  role: string;
  emailVerified: boolean;
  cargo: string;
  bio: string | null;
  fotoPerfil: string;
  links: MemberLink[];
  directorias: Directorate[];
  permissions: string[];
  exibirAoPublico: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type MemberCreatePayload = {
  nome: string;
  email: string;
  password: string;
  role: string;
  cargo?: string;
  fotoPerfil?: string;
  links?: MemberLinkPayload[];
  diretoriaIds?: number[];
  exibirAoPublico?: boolean;
};

export type MemberUpdatePayload = Omit<MemberCreatePayload, "role">;

export type MemberAttachPayload = {
  cargo?: string;
  fotoPerfil?: string;
  links?: MemberLinkPayload[];
  diretoriaIds?: number[];
  exibirAoPublico?: boolean;
};

export type InviteMemberPayload = {
  nome: string;
  email: string;
  role: string;
  cargo?: string;
  fotoPerfil?: string;
  links?: MemberLinkPayload[];
  diretoriaIds?: number[];
  exibirAoPublico?: boolean;
};

export type InviteResponse = {
  memberId: number;
  userId: number;
  email: string;
  inviteUrl: string;
  emailSent: boolean;
  expiresAt: string;
};

export async function getAllMembers() {
  return (await http.get<MemberAdminBackend[]>("/admin/members")).data;
}

export async function getMemberById(id: number) {
  return (await http.get<MemberAdminBackend>(`/admin/members/${id}`)).data;
}

export async function createMember(data: MemberCreatePayload) {
  return (await http.post<MemberAdminBackend>("/admin/members", data)).data;
}

export async function updateMember(id: number, data: MemberUpdatePayload) {
  return (await http.put<MemberAdminBackend>(`/admin/members/${id}`, data)).data;
}

export async function deleteMember(id: number) {
  await http.delete(`/admin/members/${id}`);
}

export async function attachMember(userId: number, data: MemberAttachPayload) {
  return (await http.post<MemberAdminBackend>(`/admin/users/${userId}/member`, data)).data;
}

export async function inviteMember(data: InviteMemberPayload) {
  return (await http.post<InviteResponse>("/admin/members/invite", data)).data;
}

export async function resendMemberInvite(memberId: number) {
  return (await http.post<InviteResponse>(`/admin/members/${memberId}/invite`)).data;
}

export type MyMemberProfile = {
  id: number;
  nome: string;
  email: string;
  cargo: string | null;
  bio: string | null;
  fotoPerfil: string | null;
  links: MemberLink[];
  directorias: Directorate[];
  exibirAoPublico: boolean;
};

export type MyMemberProfilePayload = {
  bio: string;
  fotoPerfil: string;
  links: MemberLinkPayload[];
  exibirAoPublico: boolean;
};

export async function getPublicMembers() {
  return (await http.get<MemberPublicBackend[]>("/members")).data;
}

export async function getMyMemberProfile() {
  return (await http.get<MyMemberProfile>("/users/me/member")).data;
}

export async function updateMyMemberProfile(data: MyMemberProfilePayload) {
  return (await http.put<MyMemberProfile>("/users/me/member", data)).data;
}
