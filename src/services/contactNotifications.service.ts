import { http } from "./api";

export type ContactNotificationUser = {
  id: number;
  nome: string;
  email: string;
};

export type ContactNotificationSettings = {
  recipients: ContactNotificationUser[];
  available: ContactNotificationUser[];
};

export async function getContactNotificationSettings() {
  const res = await http.get<ContactNotificationSettings>(
    "/admin/contact-notifications"
  );
  return res.data;
}

export async function updateContactNotificationSettings(userIds: number[]) {
  const res = await http.put<ContactNotificationSettings>(
    "/admin/contact-notifications",
    { userIds }
  );
  return res.data;
}
