import { http } from "./api";

export type UserBackend = {
  id: number;
  nome: string;
  email: string;
  roles: string[];
  emailVerified: boolean;
  hasMember: boolean;
  memberId: number | null;
  createdAt: string;
  updatedAt: string | null;
};

export async function getAllUsers() {
  return (await http.get<UserBackend[]>("/admin/users")).data;
}

export async function updateUserRole(id: number, role: string) {
  return (await http.patch<UserBackend>(`/admin/users/${id}/role`, { role })).data;
}

export async function deleteUser(id: number) {
  await http.delete(`/admin/users/${id}`);
}

export async function updateProfilePicture(profilePictureUrl: string) {
  const res = await http.patch("/users/me/profile-picture", { profilePictureUrl });
  return res.data;
}
