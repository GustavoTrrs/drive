import { http } from "./api";

export type MemberProductivity = {
  memberId: number;
  nome: string;
  cargo: string | null;
  fotoPerfil: string | null;
  diretorias: string[];
  tasksTodo: number;
  tasksInProgress: number;
  tasksDone: number;
  tasksTotal: number;
  completionRate: number;
  periodPoints: number;
};

export type ProductivityOverview = {
  periodId: number | null;
  periodName: string | null;
  members: MemberProductivity[];
};

export const getProductivityOverview = async () =>
  (await http.get<ProductivityOverview>("/admin/productivity")).data;
