export type DashboardStats = {
  postsPublicados: number;
  postsRascunho: number;
  casesPublicados: number;
  casesRascunho: number;
};

export const emptyDashboardStats: DashboardStats = {
  postsPublicados: 0,
  postsRascunho: 0,
  casesPublicados: 0,
  casesRascunho: 0,
};
