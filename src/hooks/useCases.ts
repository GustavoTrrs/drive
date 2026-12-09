import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPublishedCases,
  getAllCases,
  getFeaturedCases,
  getPublishedCaseBySlug,
  getCaseImages,
  createCase,
  updateCase,
  deleteCase,
  type CasePayload,
} from "@/services/cases.service";

export function usePublishedCases(page = 0, size = 9) {
  return useQuery({
    queryKey: ["cases", "published", page],
    queryFn: () => getPublishedCases(page, size),
  });
}

export function usePublishedCase(slug: string) {
  return useQuery({
    queryKey: ["cases", "published", "detail", slug],
    queryFn: () => getPublishedCaseBySlug(slug),
    enabled: !!slug,
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } })?.response
        ?.status;
      if (status === 404) return false;
      return failureCount < 2;
    },
  });
}

export function useCaseImages(slug: string) {
  return useQuery({
    queryKey: ["cases", "images", slug],
    queryFn: () => getCaseImages(slug),
    enabled: !!slug,
    retry: false,
  });
}

export function useFeaturedCases() {
  return useQuery({
    queryKey: ["cases", "featured"],
    queryFn: () => getFeaturedCases(),
  });
}

export function useAllCases(page = 0, size = 10) {
  return useQuery({
    queryKey: ["cases", "all", page],
    queryFn: () => getAllCases(page, size),
  });
}

export function useCreateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CasePayload) => createCase(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cases"] }),
  });
}

export function useUpdateCase(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CasePayload) => updateCase(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cases"] }),
  });
}

export function useDeleteCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteCase(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cases"] }),
  });
}

export function useCasePageIndex(caseId: number | null, pageSize: number) {
  return useQuery({
    queryKey: ["cases", "locate", caseId, pageSize],
    enabled: caseId !== null,
    queryFn: async () => {
      const res = await getPublishedCases(0, 200);
      const index = res.content.findIndex((c) => c.id === caseId);
      return index === -1 ? -1 : Math.floor(index / pageSize);
    },
  });
}
