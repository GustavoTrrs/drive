import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  checkDriveConnection,
  copyDriveItem,
  createDriveFolder,
  deleteDriveItem,
  disconnectDrive,
  getDriveConnection,
  getDriveFolder,
  getDriveFolderTree,
  getDriveStorage,
  moveDriveItem,
  renameDriveItem,
  searchDrive,
  uploadDriveFiles,
  type DriveConnection,
} from "@/services/googleDrive.service";

const ROOT_KEY = ["google-drive"] as const;

export function useDriveConnection() {
  return useQuery({
    queryKey: [...ROOT_KEY, "connection"],
    queryFn: getDriveConnection,
  });
}

export function useDriveFolder(folderId: string | null, enabled = true) {
  return useQuery({
    queryKey: [...ROOT_KEY, "folder", folderId],
    queryFn: () => getDriveFolder(folderId),
    enabled,
    retry: false,
  });
}

export function useDriveSearch(query: string, enabled = true) {
  const term = query.trim();
  return useQuery({
    queryKey: [...ROOT_KEY, "search", term],
    queryFn: () => searchDrive(term),
    enabled: enabled && term.length >= 2,
    retry: false,
  });
}

export function useDriveFolderTree(enabled = true) {
  return useQuery({
    queryKey: [...ROOT_KEY, "tree"],
    queryFn: getDriveFolderTree,
    enabled,
  });
}

export function useDriveStorage(enabled = true) {
  return useQuery({
    queryKey: [...ROOT_KEY, "storage"],
    queryFn: getDriveStorage,
    enabled,
    retry: false,
    staleTime: 60_000,
  });
}

function useInvalidateDrive() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ROOT_KEY });
}

/**
 * Aplica o novo status da conexão na hora. Se ela não estiver mais ativa,
 * descarta os dados do explorador em vez de recarregá-los (evita chamadas
 * que só responderiam 503).
 */
function useApplyConnection() {
  const queryClient = useQueryClient();
  return (connection: DriveConnection) => {
    queryClient.setQueryData([...ROOT_KEY, "connection"], connection);
    if (connection.connected) {
      void queryClient.invalidateQueries({
        queryKey: ROOT_KEY,
        predicate: (query) => query.queryKey[1] !== "connection",
      });
    } else {
      queryClient.removeQueries({
        queryKey: ROOT_KEY,
        predicate: (query) => query.queryKey[1] !== "connection",
      });
    }
  };
}

export function useCheckDriveConnection() {
  const apply = useApplyConnection();
  return useMutation({ mutationFn: checkDriveConnection, onSuccess: apply });
}

export function useDisconnectDrive() {
  const apply = useApplyConnection();
  return useMutation({ mutationFn: disconnectDrive, onSuccess: apply });
}

export function useCreateDriveFolder() {
  const invalidate = useInvalidateDrive();
  return useMutation({
    mutationFn: ({ name, parentId }: { name: string; parentId: string | null }) =>
      createDriveFolder(name, parentId),
    onSuccess: invalidate,
  });
}

export function useRenameDriveItem() {
  const invalidate = useInvalidateDrive();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameDriveItem(id, name),
    onSuccess: invalidate,
  });
}

export function useMoveDriveItem() {
  const invalidate = useInvalidateDrive();
  return useMutation({
    mutationFn: ({ id, parentId }: { id: string; parentId: string | null }) =>
      moveDriveItem(id, parentId),
    onSuccess: invalidate,
  });
}

export function useCopyDriveItem() {
  const invalidate = useInvalidateDrive();
  return useMutation({
    mutationFn: ({ id, parentId }: { id: string; parentId: string | null }) =>
      copyDriveItem(id, parentId),
    onSuccess: invalidate,
  });
}

export function useDeleteDriveItem() {
  const invalidate = useInvalidateDrive();
  return useMutation({
    mutationFn: (id: string) => deleteDriveItem(id),
    onSuccess: invalidate,
  });
}

export function useUploadDriveFiles() {
  const invalidate = useInvalidateDrive();
  return useMutation({
    mutationFn: ({
      folderId,
      files,
      onProgress,
    }: {
      folderId: string | null;
      files: File[];
      onProgress?: (percent: number) => void;
    }) => uploadDriveFiles(folderId, files, onProgress),
    onSuccess: invalidate,
  });
}
