import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createFolder,
  deleteFile,
  deleteFolder,
  getFileTree,
  getFolderBreadcrumb,
  getFolderItems,
  getStorageUsage,
  moveFile,
  moveFolder,
  renameFile,
  renameFolder,
  searchFiles,
  uploadFiles,
} from "@/services/files.service";

export function useFileTree() {
  return useQuery({
    queryKey: ["files", "tree"],
    queryFn: getFileTree,
  });
}

export function useFolderItems(folderId: number | null, enabled = true) {
  return useQuery({
    queryKey: ["files", "items", folderId],
    queryFn: () => getFolderItems(folderId),
    enabled,
  });
}

export function useFolderBreadcrumb(folderId: number | null, enabled = true) {
  return useQuery({
    queryKey: ["files", "breadcrumb", folderId],
    queryFn: () => getFolderBreadcrumb(folderId),
    enabled,
  });
}

export function useFileSearch(query: string) {
  const term = query.trim();
  return useQuery({
    queryKey: ["files", "search", term],
    queryFn: () => searchFiles(term),
    enabled: term.length >= 2,
  });
}

export function useStorageUsage() {
  return useQuery({
    queryKey: ["files", "usage"],
    queryFn: getStorageUsage,
  });
}

function useInvalidateFiles() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["files"] });
}

export function useCreateFolder() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: ({ nome, parentId }: { nome: string; parentId: number | null }) =>
      createFolder(nome, parentId),
    onSuccess: invalidate,
  });
}

export function useRenameFolder() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: ({ id, nome }: { id: number; nome: string }) =>
      renameFolder(id, nome),
    onSuccess: invalidate,
  });
}

export function useMoveFolder() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: ({ id, parentId }: { id: number; parentId: number | null }) =>
      moveFolder(id, parentId),
    onSuccess: invalidate,
  });
}

export function useDeleteFolder() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: (id: number) => deleteFolder(id),
    onSuccess: invalidate,
  });
}

export function useUploadFiles() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: ({
      folderId,
      files,
      onProgress,
    }: {
      folderId: number | null;
      files: File[];
      onProgress?: (percent: number) => void;
    }) => uploadFiles(folderId, files, onProgress),
    onSuccess: invalidate,
  });
}

export function useRenameFile() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: ({ id, nome }: { id: number; nome: string }) =>
      renameFile(id, nome),
    onSuccess: invalidate,
  });
}

export function useMoveFile() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: ({ id, folderId }: { id: number; folderId: number | null }) =>
      moveFile(id, folderId),
    onSuccess: invalidate,
  });
}

export function useDeleteFile() {
  const invalidate = useInvalidateFiles();
  return useMutation({
    mutationFn: (id: number) => deleteFile(id),
    onSuccess: invalidate,
  });
}
