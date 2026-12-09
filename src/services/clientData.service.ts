import { http } from "./api";

export type ClientPersonType = "PF" | "PJ";

export type MaritalStatus =
  | "SOLTEIRO"
  | "CASADO"
  | "DIVORCIADO"
  | "VIUVO"
  | "UNIAO_ESTAVEL"
  | "OUTRO";

export type ClientDataFieldGroup = "IDENTIFICACAO" | "ENDERECO" | "CONTATO";

export type ClientDataField = {
  code: string;
  label: string;
  group: ClientDataFieldGroup;
  groupLabel: string;
  required: boolean;
  appliesTo: ClientPersonType | "AMBOS";
};

export type ClientProfile = {
  clientId: number | null;
  tipoPessoa: ClientPersonType;
  nomeCompleto: string | null;
  cpf: string | null;
  rg: string | null;
  orgaoEmissor: string | null;
  dataNascimento: string | null;
  estadoCivil: MaritalStatus | null;
  profissao: string | null;
  razaoSocial: string | null;
  nomeFantasia: string | null;
  cnpj: string | null;
  inscricaoEstadual: string | null;
  representanteNome: string | null;
  representanteCpf: string | null;
  representanteCargo: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  email: string | null;
  telefone: string | null;
  origem: "ADMIN" | "CLIENTE" | null;
  updatedAt: string | null;
  completeness: number;
  camposPendentes: string[];
};

export type ClientDataRequestStatus = "PENDENTE" | "RESPONDIDO" | "CANCELADO";

export type ClientDataRequest = {
  id: number;
  clientId: number;
  status: ClientDataRequestStatus;
  campos: string[];
  expiresAt: string;
  createdAt: string;
  answeredAt: string | null;
  expirado: boolean;
  emailEnviado: boolean;
  link: string | null;
  previewLink: string | null;
};

export type ClientDataPayload = {
  tipoPessoa: ClientPersonType;
  nomeCompleto?: string | null;
  cpf?: string | null;
  rg?: string | null;
  orgaoEmissor?: string | null;
  dataNascimento?: string | null;
  estadoCivil?: MaritalStatus | null;
  profissao?: string | null;
  razaoSocial?: string | null;
  nomeFantasia?: string | null;
  cnpj?: string | null;
  inscricaoEstadual?: string | null;
  representanteNome?: string | null;
  representanteCpf?: string | null;
  representanteCargo?: string | null;
  cep?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  complemento?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
  email?: string | null;
  telefone?: string | null;
  consentimentoLgpd?: boolean;
};

export type PublicClientData = {
  clientNome: string;
  clientEmail: string | null;
  clientTelefone: string | null;
  status: ClientDataRequestStatus;
  expiresAt: string;
  campos: ClientDataField[];
  perfil: ClientProfile;
};

export async function getClientDataFields() {
  const res = await http.get<ClientDataField[]>("/admin/client-data-fields");
  return res.data;
}

export async function getClientProfile(clientId: number) {
  const res = await http.get<ClientProfile>(`/admin/clients/${clientId}/profile`);
  return res.data;
}

export async function updateClientProfile(clientId: number, payload: ClientDataPayload) {
  const res = await http.put<ClientProfile>(`/admin/clients/${clientId}/profile`, payload);
  return res.data;
}

export async function getClientDataRequests(clientId: number) {
  const res = await http.get<ClientDataRequest[]>(
    `/admin/clients/${clientId}/data-requests`
  );
  return res.data;
}

export async function createClientDataRequest(
  clientId: number,
  payload: { campos: string[]; enviarEmail: boolean }
) {
  const res = await http.post<ClientDataRequest>(
    `/admin/clients/${clientId}/data-requests`,
    payload
  );
  return res.data;
}

export async function resendClientDataRequest(id: number) {
  const res = await http.post<ClientDataRequest>(
    `/admin/client-data-requests/${id}/resend`
  );
  return res.data;
}

export async function cancelClientDataRequest(id: number) {
  await http.delete(`/admin/client-data-requests/${id}`);
}

export async function getPublicClientData(token: string) {
  const res = await http.get<PublicClientData>(`/public/client-data/${token}`);
  return res.data;
}

export async function submitPublicClientData(token: string, payload: ClientDataPayload) {
  const res = await http.post<ClientProfile>(
    `/public/client-data/${token}`,
    payload
  );
  return res.data;
}
