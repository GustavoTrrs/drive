import { useQuery } from "@tanstack/react-query";
import {
  getGalleryPage,
  type GalleryPage,
} from "@/services/gallery.service";

export function useGalleryPage(page: GalleryPage) {
  return useQuery({
    queryKey: ["gallery", page],
    queryFn: () => getGalleryPage(page),
    staleTime: 60_000,
  });
}
