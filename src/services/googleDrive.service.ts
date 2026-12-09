import axios from "axios";
import { http } from "@/services/api";

/**
 * Módulo Google Drive. O frontend nunca recebe tokens do Google: tudo passa
 * pelo backend, que guarda a conexão e fala com a API do Drive.
 */

export type DriveConnectionStatus =
  | "NOT_CONNECTED"
  | "CONNECTED"
  | "REVOKED"
  | "DISCONNECTED";

export type DriveConnection = {
  status: DriveConnectionStatus;
  connected: boolean;
  configured: boolean;
  missingConfig?: string[];
  accountEmail?: string | null;
  accountName?: string | null;
  connectedAt?: string | null;
  connectedByName?: string | null;
  lastCheckedAt?: string | null;
  lastError?: string | null;
};

export type DriveItem = {
  id: string;
  parentId: string | null;
  name: string;
  mimeType: string;
  folder: boolean;
  size?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  createdByName?: string | null;
  updatedByName?: string | null;
  previewable: boolean;
  path?: string | null;
};

export type DriveBreadcrumbItem = { id: string; name: string };

export type DriveFolderContents = {
  folder: DriveItem | null;
  breadcrumb: DriveBreadcrumbItem[];
  folders: DriveItem[];
  files: DriveItem[];
};

export type DriveFolderNode = {
  id: string;
  name: string;
  children: DriveFolderNode[];
};

export type DriveStorage = {
  limit?: number | null;
  usage?: number | null;
  usageInDrive?: number | null;
  usageInDriveTrash?: number | null;
  available?: number | null;
  moduleUsage: number;
};

const BASE = "/admin/google-drive";

// ------------------------------------------------------------------ conexão

export async function getDriveConnection() {
  return (await http.get<DriveConnection>(`${BASE}/connection`)).data;
}

export async function startDriveAuthorization() {
  return (
    await http.post<{ authorizationUrl: string }>(`${BASE}/connection/authorize`)
  ).data;
}

export async function checkDriveConnection() {
  return (await http.post<DriveConnection>(`${BASE}/connection/check`)).data;
}

export async function disconnectDrive() {
  return (await http.delete<DriveConnection>(`${BASE}/connection`)).data;
}

// ------------------------------------------------------------------ navegação

export async function getDriveFolder(folderId: string | null) {
  const res = await http.get<DriveFolderContents>(`${BASE}/items`, {
    params: folderId ? { folderId } : undefined,
  });
  return res.data;
}

export async function searchDrive(query: string) {
  const res = await http.get<DriveItem[]>(`${BASE}/search`, {
    params: { q: query },
  });
  return res.data;
}

export async function getDriveFolderTree() {
  return (await http.get<DriveFolderNode[]>(`${BASE}/folders/tree`)).data;
}

export async function getDriveStorage() {
  return (await http.get<DriveStorage>(`${BASE}/storage`)).data;
}

// ------------------------------------------------------------------ edição

export async function createDriveFolder(name: string, parentId: string | null) {
  return (await http.post<DriveItem>(`${BASE}/folders`, { name, parentId })).data;
}

export async function renameDriveItem(id: string, name: string) {
  return (await http.patch<DriveItem>(`${BASE}/items/${encodeURIComponent(id)}`, { name })).data;
}

export async function moveDriveItem(id: string, parentId: string | null) {
  return (
    await http.post<DriveItem>(`${BASE}/items/${encodeURIComponent(id)}/move`, { parentId })
  ).data;
}

export async function copyDriveItem(id: string, parentId: string | null, name?: string) {
  return (
    await http.post<DriveItem>(`${BASE}/items/${encodeURIComponent(id)}/copy`, {
      parentId,
      name: name || null,
    })
  ).data;
}

export async function deleteDriveItem(id: string) {
  await http.delete(`${BASE}/items/${encodeURIComponent(id)}`);
}

// ------------------------------------------------------------------ conteúdo

export async function uploadDriveFiles(
  folderId: string | null,
  files: File[],
  onProgress?: (percent: number) => void
) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));
  const res = await http.post<DriveItem[]>(`${BASE}/files`, form, {
    params: folderId ? { folderId } : undefined,
    onUploadProgress: (event) => {
      if (event.total && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    },
  });
  return res.data;
}

export async function downloadDriveFile(id: string, fallbackName = "arquivo") {
  const res = await withJsonErrors(() =>
    http.get<Blob>(`${BASE}/files/${encodeURIComponent(id)}/download`, {
      responseType: "blob",
    })
  );
  return {
    blob: res.data,
    filename: filenameFromDisposition(res.headers["content-disposition"]) ?? fallbackName,
  };
}

export async function previewDriveFile(id: string) {
  const res = await withJsonErrors(() =>
    http.get<Blob>(`${BASE}/files/${encodeURIComponent(id)}/preview`, {
      responseType: "blob",
    })
  );
  return res.data;
}

/** Salva o blob como arquivo no computador do usuário. */
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * Com responseType "blob" o corpo de erro (JSON) chega como Blob. Converte
 * de volta para objeto, para a mensagem do backend aparecer ao usuário.
 */
async function withJsonErrors<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        // corpo não era JSON: mantém o erro original
      }
    }
    throw error;
  }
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
