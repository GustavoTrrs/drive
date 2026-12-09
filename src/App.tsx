import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import { PageLayout } from "./components/layout/PageLayout";
import { PageLoader } from "./components/shared/PageLoader";
import { AdminLayout } from "@/pages/auth/components/AdminLayout";
import { ProtectedRoute } from "@/pages/auth/components/ProtectedRoute";
import { ScrollToTop } from "@/components/shared/ScrollToTop";

// Lazy loading the pages
const AboutPage = lazy(() => import("./pages/about/AboutPage"));
const HomePage = lazy(() => import("./pages/home/HomePage"));
const ServicesPage = lazy(() => import("./pages/services/ServicesPage"));
const ContactPage = lazy(() => import("./pages/contact/ContactPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/legal/PrivacyPolicyPage"));
const BlogPage = lazy(() => import("./pages/blog/BlogPage"));
const BlogPostPage = lazy(() => import("./pages/blog/BlogPostPage"));
const CasesPage = lazy(() => import("@/pages/cases/CasesPage"));
const CaseDetailPage = lazy(() => import("@/pages/cases/CaseDetailPage"));
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordPage"));
const InviteAcceptPage = lazy(() => import("@/pages/auth/InviteAcceptPage"));
const ClientDataPage = lazy(() => import("@/pages/client-data/ClientDataPage"));
const AdminHomePage = lazy(() => import("@/pages/auth/AdminHomePage"));
const MyProfilePage = lazy(() => import("@/pages/profile/MyProfilePage"));
const AdminBlogPage = lazy(() => import("@/pages/blog/AdminBlogPage"));
const AdminPostFormPage = lazy(() => import("@/pages/blog/AdminPostFormPage"));
const AdminCasesPage = lazy(() => import("@/pages/cases/AdminCasesPage"));
const AdminCaseFormPage = lazy(() => import("@/pages/cases/AdminCaseFormPage"));
const AdminContactsPage = lazy(() => import("@/pages/contact/AdminContactsPage"));
const AdminServicesPage = lazy(() => import("@/pages/services/AdminServicesPage"));
const AdminServiceFormPage = lazy(() => import("@/pages/services/AdminServiceFormPage"));
const AdminPartnersPage = lazy(() => import("@/pages/partners/AdminPartnersPage"));
const AdminPartnerFormPage = lazy(() => import("@/pages/partners/AdminPartnerFormPage"));
const AdminIndicadoresPage = lazy(() => import("@/pages/indicadores/AdminIndicadoresPage"));
const AdminIndicadorFormPage = lazy(() => import("@/pages/indicadores/AdminIndicadorFormPage"));
const AdminGamificationSettingsPage = lazy(() => import("@/pages/gamification/AdminGamificationSettingsPage"));
const AdminGamificationEntriesPage = lazy(() => import("@/pages/gamification/AdminGamificationEntriesPage"));
const AdminGamificationResultsPage = lazy(() => import("@/pages/gamification/AdminGamificationResultsPage"));
const MemberGamificationPage = lazy(() => import("@/pages/gamification/MemberGamificationPage"));
const AdminMembersPage = lazy(() => import("@/pages/members/AdminMembersPage"));
const AdminMemberFormPage = lazy(() => import("@/pages/members/AdminMemberFormPage"));
const AdminInviteMemberPage = lazy(() => import("@/pages/members/AdminInviteMemberPage"));
const AdminAttachMemberPage = lazy(() => import("@/pages/members/AdminAttachMemberPage"));
const MembersPage = lazy(() => import("@/pages/members/MembersPage"));
const AdminUsersPage = lazy(() => import("@/pages/users/AdminUsersPage"));
const AdminTasksPage = lazy(() => import("@/pages/tasks/AdminTasksPage"));
const AdminGithubPullRequestsPage = lazy(() => import("@/pages/tasks/AdminGithubPullRequestsPage"));
const AdminGithubIssuesPage = lazy(() => import("@/pages/tasks/AdminGithubIssuesPage"));
const AdminTaskBoardPage = lazy(() => import("@/pages/tasks/AdminTaskBoardPage"));
const AdminTaskRecurrencesPage = lazy(() => import("@/pages/tasks/AdminTaskRecurrencesPage"));
const MyTasksPage = lazy(() => import("@/pages/tasks/MyTasksPage"));
const AdminFinancePage = lazy(() => import("@/pages/finance/AdminFinancePage"));
const AdminExpensesPage = lazy(() => import("@/pages/finance/AdminExpensesPage"));
const AdminPeoplePage = lazy(() => import("@/pages/people/AdminPeoplePage"));
const AdminProjectsPage = lazy(() => import("@/pages/projects/AdminProjectsPage"));
const AdminProjectFormPage = lazy(() => import("@/pages/projects/AdminProjectFormPage"));
const AdminProjectDetailPage = lazy(() => import("@/pages/projects/AdminProjectDetailPage"));
const AdminGithubTeamsPage = lazy(() => import("@/pages/github/AdminGithubTeamsPage"));
const AdminInfraServersPage = lazy(() => import("@/pages/infra/AdminInfraServersPage"));
const AdminInfraServerFormPage = lazy(() => import("@/pages/infra/AdminInfraServerFormPage"));
const AdminInfraServerDetailPage = lazy(() => import("@/pages/infra/AdminInfraServerDetailPage"));
const AdminClientsPage = lazy(() => import("@/pages/clients/AdminClientsPage"));
const AdminClientDetailPage = lazy(() => import("@/pages/clients/AdminClientDetailPage"));
const AdminContractsPage = lazy(() => import("@/pages/contracts/AdminContractsPage"));
const AdminContractFormPage = lazy(() => import("@/pages/contracts/AdminContractFormPage"));
const AdminInstallmentsPage = lazy(() => import("@/pages/contracts/AdminInstallmentsPage"));
const AdminTaskFormPage = lazy(() => import("@/pages/tasks/AdminTaskFormPage"));
const AdminProductivityPage = lazy(() => import("@/pages/productivity/AdminProductivityPage"));
const AdminDirectoratesPage = lazy(() => import("@/pages/members/AdminDirectoratesPage"));
const AdminAuditPage = lazy(() => import("@/pages/audit/AdminAuditPage"));
const AdminGalleryPage = lazy(() => import("@/pages/gallery/AdminGalleryPage"));
const FileExplorerPage = lazy(() => import("@/pages/files/FileExplorerPage"));
const GoogleDrivePage = lazy(() => import("@/pages/google-drive/GoogleDrivePage"));
const SessionExpiredPage = lazy(() => import("@/pages/errors/SessionExpiredPage"));
const LoggedOutPage = lazy(() => import("@/pages/errors/LoggedOutPage"));
const SystemErrorPage = lazy(() => import("@/pages/errors/SystemErrorPage"));
const NotFoundPage = lazy(() => import("@/pages/errors/NotFoundPage"));


function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<PageLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/sobre-nos" element={<AboutPage />} />
              <Route path="/servicos" element={<ServicesPage />} />
              <Route path="/contato" element={<ContactPage />} />
              <Route path="/cases" element={<CasesPage />} />
              <Route path="/cases/:slug" element={<CaseDetailPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/politica-de-privacidade" element={<PrivacyPolicyPage />} />
              <Route path="/equipe" element={<MembersPage />} />
            </Route>

            <Route path="/convite" element={<InviteAcceptPage />} />
            <Route path="/dados-do-cliente" element={<ClientDataPage />} />
            <Route path="/admin" element={<LoginPage />} />
            <Route path="/admin/esqueci-senha" element={<ForgotPasswordPage />} />
            <Route path="/admin/redefinir-senha" element={<ResetPasswordPage />} />
            <Route path="/admin/sessao-expirada" element={<SessionExpiredPage />} />
            <Route path="/admin/sessao-encerrada" element={<LoggedOutPage />} />
            <Route path="/admin/erro" element={<SystemErrorPage />} />
            <Route path="/admin/login" element={<Navigate to="/admin" replace />} />
            <Route path="/login" element={<Navigate to="/admin" replace />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/inicio" element={<Navigate to="/" replace />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin/home" element={<AdminHomePage />} />
                  <Route path="/admin/perfil" element={<MyProfilePage />} />
                  <Route path="/admin/blog" element={<AdminBlogPage />} />
                  <Route path="/admin/blog/new" element={<AdminPostFormPage />} />
                  <Route path="/admin/blog/:id/edit" element={<AdminPostFormPage />} />
                  <Route path="/admin/cases" element={<AdminCasesPage />} />
                  <Route path="/admin/cases/new" element={<AdminCaseFormPage />} />
                  <Route path="/admin/cases/:id/edit" element={<AdminCaseFormPage />} />
                  <Route path="/admin/contacts" element={<AdminContactsPage />} />
                  <Route path="/admin/services" element={<AdminServicesPage />} />
                  <Route path="/admin/services/new" element={<AdminServiceFormPage />} />
                  <Route path="/admin/services/:id/edit" element={<AdminServiceFormPage />} />
                  <Route path="/admin/partners" element={<AdminPartnersPage />} />
                  <Route path="/admin/partners/new" element={<AdminPartnerFormPage />} />
                  <Route path="/admin/partners/:id/edit" element={<AdminPartnerFormPage />} />
                  <Route path="/admin/indicadores" element={<AdminIndicadoresPage />} />
                  <Route path="/admin/indicadores/new" element={<AdminIndicadorFormPage />} />
                  <Route path="/admin/indicadores/:id/edit" element={<AdminIndicadorFormPage />} />
                  <Route path="/admin/gamificacao/lancamentos" element={<AdminGamificationEntriesPage />} />
                  <Route path="/admin/gamificacao/resultados" element={<AdminGamificationResultsPage />} />
                  <Route path="/admin/gamificacao/parametros" element={<AdminGamificationSettingsPage />} />
                  <Route path="/admin/gamificacao/minha-pontuacao" element={<MemberGamificationPage />} />
                <Route path="/admin/members" element={<AdminMembersPage />} />
                <Route path="/admin/diretorias" element={<AdminDirectoratesPage />} />
                <Route path="/admin/members/new" element={<AdminMemberFormPage />} />
                <Route path="/admin/members/:id/edit" element={<AdminMemberFormPage />} />
                <Route path="/admin/members/invite" element={<AdminInviteMemberPage />} />
                <Route path="/admin/members/attach" element={<AdminAttachMemberPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/tasks" element={<AdminTaskBoardPage tipo="EMPRESA" />} />
                <Route path="/admin/tasks/lista" element={<AdminTasksPage tipo="EMPRESA" />} />
                <Route path="/admin/tasks/projetos" element={<AdminTaskBoardPage tipo="PROJETOS" />} />
                <Route path="/admin/tasks/projetos/lista" element={<AdminTasksPage tipo="PROJETOS" />} />
                <Route path="/admin/tasks/fixas" element={<AdminTaskRecurrencesPage />} />
                <Route path="/admin/tasks/minhas" element={<MyTasksPage />} />
                <Route path="/admin/tasks/pull-requests" element={<AdminGithubPullRequestsPage />} />
                <Route path="/admin/tasks/issues" element={<AdminGithubIssuesPage />} />
                <Route path="/admin/tasks/new" element={<AdminTaskFormPage />} />
                <Route path="/admin/tasks/:id/edit" element={<AdminTaskFormPage />} />
                <Route path="/admin/financeiro" element={<AdminFinancePage />} />
                <Route
                  path="/admin/gestao-de-pessoas"
                  element={<AdminPeoplePage />}
                />
                <Route path="/admin/produtividade" element={<AdminProductivityPage />} />
                <Route path="/admin/projetos" element={<AdminProjectsPage />} />
                <Route path="/admin/projetos/novo" element={<AdminProjectFormPage />} />
                <Route path="/admin/projetos/:id" element={<AdminProjectDetailPage />} />
                <Route path="/admin/projetos/:id/editar" element={<AdminProjectFormPage />} />
                <Route path="/admin/github/times" element={<AdminGithubTeamsPage />} />
                <Route path="/admin/infra/servidores" element={<AdminInfraServersPage />} />
                <Route path="/admin/infra/servidores/novo" element={<AdminInfraServerFormPage />} />
                <Route path="/admin/infra/servidores/:id" element={<AdminInfraServerDetailPage />} />
                <Route path="/admin/infra/servidores/:id/editar" element={<AdminInfraServerFormPage />} />
                <Route path="/admin/clientes" element={<AdminClientsPage />} />
                <Route path="/admin/clientes/:id" element={<AdminClientDetailPage />} />
                <Route path="/admin/contratos" element={<AdminContractsPage />} />
                <Route path="/admin/contratos/novo" element={<AdminContractFormPage />} />
                <Route path="/admin/contratos/:id/editar" element={<AdminContractFormPage />} />
                <Route path="/admin/faturas" element={<AdminInstallmentsPage />} />
                <Route path="/admin/despesas" element={<AdminExpensesPage />} />
                <Route path="/admin/galeria" element={<AdminGalleryPage />} />
                <Route path="/admin/arquivos" element={<FileExplorerPage />} />
                <Route path="/admin/google-drive" element={<GoogleDrivePage />} />
                <Route path="/admin/auditoria" element={<AdminAuditPage />} />
                </Route>
              </Route>
            <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
    </BrowserRouter>
  );
}

export default App;
