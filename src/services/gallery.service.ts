import { fileUrl, http } from "./api";

export type GalleryPage = "HOME" | "ABOUT" | "TEAM";

export const GALLERY_PAGE_OPTIONS: Array<{
  value: GalleryPage;
  label: string;
  hint: string;
}> = [
  { value: "HOME", label: "Home", hint: "Hero e seção de galeria" },
  { value: "ABOUT", label: "Sobre", hint: "Hero e seção de galeria" },
  { value: "TEAM", label: "Equipe", hint: "Apenas hero" },
];

export type GalleryPhoto = {
  id: number;
  albumId: number;
  albumTitulo: string | null;
  titulo: string | null;
  descricao: string | null;
  altText: string | null;
  imagemUrl: string;
  thumbnailUrl: string | null;
  largura: number | null;
  altura: number | null;
  ordem: number;
  destaque: boolean;
  publicado: boolean;
  paginas: GalleryPage[];
  createdAt: string;
  updatedAt: string | null;
};

export type GalleryAlbum = {
  id: number;
  titulo: string;
  slug: string;
  descricao: string | null;
  capaUrl: string | null;
  ordem: number;
  ativo: boolean;
  totalFotos: number;
  createdAt: string;
  updatedAt: string | null;
};

export type GalleryPageResponse = {
  hero: GalleryPhoto[];
  gallery: GalleryPhoto[];
};

export type GalleryAlbumPayload = {
  titulo: string;
  descricao?: string;
  capaUrl?: string;
  ordem?: number;
  ativo?: boolean;
};

export type GalleryPhotoUpdatePayload = {
  albumId?: number;
  titulo?: string;
  descricao?: string;
  altText?: string;
  ordem?: number;
  destaque?: boolean;
  publicado?: boolean;
  paginas?: GalleryPage[];
};

export async function getGalleryPage(page: GalleryPage) {
  const res = await http.get<GalleryPageResponse>(`/gallery/pages/${page}`);
  return res.data;
}

export async function getGalleryAlbums() {
  const res = await http.get<GalleryAlbum[]>("/admin/gallery/albums");
  return res.data;
}

export async function createGalleryAlbum(payload: GalleryAlbumPayload) {
  const res = await http.post<GalleryAlbum>("/admin/gallery/albums", payload);
  return res.data;
}

export async function updateGalleryAlbum(id: number, payload: GalleryAlbumPayload) {
  const res = await http.put<GalleryAlbum>(`/admin/gallery/albums/${id}`, payload);
  return res.data;
}

export async function deleteGalleryAlbum(id: number) {
  await http.delete(`/admin/gallery/albums/${id}`);
}

export async function getGalleryPhotos(albumId?: number) {
  const res = await http.get<GalleryPhoto[]>("/admin/gallery/photos", {
    params: albumId ? { albumId } : undefined,
  });
  return res.data;
}

export async function uploadGalleryPhotos(albumId: number, files: File[]) {
  const form = new FormData();
  form.append("albumId", String(albumId));
  files.forEach((file) => form.append("files", file));

  const res = await http.post<GalleryPhoto[]>("/admin/gallery/photos", form);
  return res.data;
}

export async function updateGalleryPhoto(
  id: number,
  payload: GalleryPhotoUpdatePayload
) {
  const res = await http.put<GalleryPhoto>(`/admin/gallery/photos/${id}`, payload);
  return res.data;
}

export async function deleteGalleryPhoto(id: number) {
  await http.delete(`/admin/gallery/photos/${id}`);
}

export function galleryImageUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  if (url.startsWith("/imgs/")) return url;
  return fileUrl(url);
}
