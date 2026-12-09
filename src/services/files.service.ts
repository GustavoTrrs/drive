import { http } from "@/services/api";

export type FileFolder = {
  id: number;
  nome: string;
  parentId: number | null;
  totalArquivos: number;
  escopo: "GERAL" | "DIRETORIA" | "MODELOS";
  diretoriaId: number | null;
  sistema: boolean;
  chaveSistema: string | null;
  podeGerenciar: boolean;
  podeExcluir: boolean;
  podeGerenciarConteudo: boolean;
  podeExcluirConteudo: boolean;
  children: FileFolder[];
};

export type FileAsset = {
  id: number;
  folderId: number | null;
  nomeExibicao: string;
  nomeOriginal: string;
  mime: string;
  tamanho: number;
  createdAt: string;
  updatedAt: string | null;
};

export type FolderItems = {
  folder: FileFolder | null;
  folders: FileFolder[];
  files: FileAsset[];
  podeGerenciarConteudo: boolean;
  podeExcluirConteudo: boolean;
};

export type FileSearchResult = {
  file: FileAsset;
  folderPath: string;
};

export type StorageUsage = {
  usado: number;
  limite: number;
};

export type ContractDocuments = {
  folderId: number | null;
  folderName: string | null;
  files: FileAsset[];
  foldersCount: number;
  podeGerenciarConteudo: boolean;
  podeExcluirConteudo: boolean;
};

export async function getFileTree() {
  const res = await http.get<FileFolder[]>("/admin/files/tree");
  return res.data;
}

export async function getFolderItems(folderId: number | null) {
  const url = folderId
    ? `/admin/files/folders/${folderId}/items`
    : "/admin/files/items";
  const res = await http.get<FolderItems>(url);
  return res.data;
}

export async function getFolderBreadcrumb(folderId: number | null) {
  const url = folderId
    ? `/admin/files/folders/${folderId}/breadcrumb`
    : "/admin/files/breadcrumb";
  const res = await http.get<FileFolder[]>(url);
  return res.data;
}

export async function createFolder(nome: string, parentId: number | null) {
  const res = await http.post<FileFolder>("/admin/files/folders", {
    nome,
    parentId,
  });
  return res.data;
}

export async function renameFolder(id: number, nome: string) {
  const res = await http.put<FileFolder>(`/admin/files/folders/${id}`, {
    nome,
  });
  return res.data;
}

export async function moveFolder(id: number, parentId: number | null) {
  const res = await http.put<FileFolder>(`/admin/files/folders/${id}/move`, {
    parentId,
  });
  return res.data;
}

export async function deleteFolder(id: number) {
  await http.delete(`/admin/files/folders/${id}`);
}

export async function uploadFiles(
  folderId: number | null,
  files: File[],
  onProgress?: (percent: number) => void
) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));

  const res = await http.post<FileAsset[]>("/admin/files/files", form, {
    params: folderId ? { folderId } : undefined,
    onUploadProgress: (event) => {
      if (event.total && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    },
  });
  return res.data;
}

export async function renameFile(id: number, nome: string) {
  const res = await http.put<FileAsset>(`/admin/files/files/${id}`, { nome });
  return res.data;
}

export async function moveFile(id: number, folderId: number | null) {
  const res = await http.put<FileAsset>(`/admin/files/files/${id}/move`, {
    folderId,
  });
  return res.data;
}

export async function deleteFile(id: number) {
  await http.delete(`/admin/files/files/${id}`);
}

export async function searchFiles(query: string) {
  const res = await http.get<FileSearchResult[]>("/admin/files/search", {
    params: { q: query },
  });
  return res.data;
}

export async function getStorageUsage() {
  const res = await http.get<StorageUsage>("/admin/files/usage");
  return res.data;
}

export async function getContractDocuments(contractId: number) {
  const res = await http.get<ContractDocuments>(
    `/admin/contracts/${contractId}/documents`
  );
  return res.data;
}

export async function uploadContractDocuments(
  contractId: number,
  files: File[],
  onProgress?: (percent: number) => void
) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));

  const res = await http.post<FileAsset[]>(
    `/admin/contracts/${contractId}/documents`,
    form,
    {
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    }
  );
  return res.data;
}

export async function deleteContractDocument(
  contractId: number,
  fileId: number
) {
  await http.delete(`/admin/contracts/${contractId}/documents/${fileId}`);
}

export type RolePermission = {
  ver: boolean;
  gerenciar: boolean;
  excluir: boolean;
};

export type DirectorateFolderPermission = {
  folderId: number;
  parentId: number | null;
  nome: string;
  caminho: string;
  sistema: boolean;
  herda: boolean;
  origem: "PROPRIA" | "PAI" | "ESCOPO";
  membro: RolePermission;
  diretor: RolePermission;
};

export async function getDirectorateFolderPermissions(diretoriaId: number) {
  const res = await http.get<DirectorateFolderPermission[]>(
    `/admin/diretorias/${diretoriaId}/folder-permissions`
  );
  return res.data;
}

export async function updateDirectorateFolderPermissions(
  diretoriaId: number,
  folders: Array<{
    folderId: number;
    membro: RolePermission;
    diretor: RolePermission;
  }>
) {
  const res = await http.put<DirectorateFolderPermission[]>(
    `/admin/diretorias/${diretoriaId}/folder-permissions`,
    { folders }
  );
  return res.data;
}

function filenameFromDisposition(value: string | undefined) {
  if (!value) return null;

  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(value);
  if (utf8) {
    try {
      return decodeURIComponent(utf8[1]);
    } catch {
      return utf8[1];
    }
  }

  const quoted = /filename="([^"]+)"/i.exec(value);
  return quoted ? quoted[1] : null;
}

export async function downloadFile(id: number) {
  const res = await http.get<Blob>(`/admin/files/files/${id}/download`, {
    responseType: "blob",
  });

  const header = res.headers["content-disposition"] as string | undefined;
  return {
    blob: res.data,
    filename: filenameFromDisposition(header) ?? "arquivo",
  };
}

export async function getFilePreview(id: number) {
  const res = await http.get<Blob>(`/admin/files/files/${id}/preview`, {
    responseType: "blob",
  });
  return res.data;
}
