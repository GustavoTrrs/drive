import { http } from "./api";

export type CaseBackend = {
  id: number;
  nomeProjeto: string;
  slug: string;
  cliente: string;
  descricao: string;
  imagemCapa: string;
  siteUrl: string;
  depoimento: string;
  tags: { id: number; nome: string }[];
  exibirAoPublico: boolean;
  featured?: boolean; // ainda não existe no backend. Quando existir, tirar o "?"
  createdAt: string;
  updatedAt: string;
};

export type CasePayload = {
  nomeProjeto: string;
  cliente?: string;
  descricao: string;
  imagemCapa?: string;
  siteUrl?: string;
  depoimento?: string;
  tagIds?: number[];
  exibirAoPublico: boolean;
  featured?: boolean;
};

export type Page<T> = {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
};

const toPayload = (c: CasePayload) => ({
  nomeProjeto: c.nomeProjeto,
  cliente: c.cliente ?? "",
  descricao: c.descricao,
  imagemCapa: c.imagemCapa ?? "",
  siteUrl: c.siteUrl ?? "",
  depoimento: c.depoimento ?? "",
  tagIds: c.tagIds ?? [],
  exibirAoPublico: c.exibirAoPublico,
  featured: c.featured ?? false,
});

/* Public */
export async function getPublishedCases(page = 0, size = 9) {
  const res = await http.get<Page<CaseBackend>>("/cases", { params: { page, size } });
  return res.data;
}

export async function getFeaturedCases() {
  const res = await http.get<Page<CaseBackend>>("/cases", {
    params: { page: 0, size: 50 },
  });

  return res.data.content.filter((c) => c.featured);
}

export async function getPublishedCaseBySlug(slug: string) {
  const res = await http.get<CaseBackend>(`/cases/${encodeURIComponent(slug)}`);
  return res.data;
}

/* Admin */
export async function getAllCases(page = 0, size = 10) {
  const res = await http.get<Page<CaseBackend>>("/admin/cases", { params: { page, size } });
  return res.data;
}

export async function getCaseById(id: number) {
  const res = await http.get<CaseBackend>(`/admin/cases/${id}`);
  return res.data;
}

export function toCasePayload(item: CaseBackend): CasePayload {
  return {
    nomeProjeto: item.nomeProjeto ?? "",
    cliente: item.cliente ?? "",
    descricao: item.descricao ?? "",
    imagemCapa: item.imagemCapa ?? "",
    siteUrl: item.siteUrl ?? "",
    depoimento: item.depoimento ?? "",
    tagIds: item.tags?.map((tag) => tag.id) ?? [],
    exibirAoPublico: item.exibirAoPublico ?? false,
    featured: item.featured ?? false,
  };
}

export async function createCase(data: CasePayload) {
  const res = await http.post<CaseBackend>("/admin/cases", toPayload(data));
  return res.data;
}

export async function updateCase(id: number, data: CasePayload) {
  const res = await http.put<CaseBackend>(`/admin/cases/${id}`, toPayload(data));
  return res.data;
}

export async function deleteCase(id: number) {
  await http.delete(`/admin/cases/${id}`);
}

/* Imagens do case */
export type CaseImage = {
  id: number;
  imagemUrl: string;
  thumbnailUrl: string | null;
  altText: string | null;
  ordem: number;
  capa: boolean;
};

export async function getCaseImages(slug: string) {
  const res = await http.get<CaseImage[]>(
    `/cases/${encodeURIComponent(slug)}/images`
  );
  return res.data;
}

export async function getAdminCaseImages(caseId: number) {
  const res = await http.get<CaseImage[]>(`/admin/cases/${caseId}/images`);
  return res.data;
}

export async function uploadCaseImages(caseId: number, files: File[]) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));
  const res = await http.post<CaseImage[]>(
    `/admin/cases/${caseId}/images`,
    form
  );
  return res.data;
}

export async function deleteCaseImage(caseId: number, imageId: number) {
  await http.delete(`/admin/cases/${caseId}/images/${imageId}`);
}

export async function reorderCaseImages(caseId: number, imageIds: number[]) {
  const res = await http.put<CaseImage[]>(
    `/admin/cases/${caseId}/images/order`,
    { imageIds }
  );
  return res.data;
}

export async function setCaseCover(caseId: number, imageId: number) {
  const res = await http.put<CaseImage[]>(
    `/admin/cases/${caseId}/images/${imageId}/cover`
  );
  return res.data;
}