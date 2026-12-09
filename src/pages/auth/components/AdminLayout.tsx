import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { AccessDenied } from "./AccessDenied";
import { AdminCommandPalette } from "./AdminCommandPalette";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import { recordRecentNavPage } from "./adminNavigation";

const permissionRules: Array<{
  base: string;
  view?: string;
  manage?: string;
  anyOf?: string[];
  free?: boolean;
  projetos?: boolean;
  requiresManage?: boolean;
}> = [
  { base: "/admin/home", view: "DASHBOARD_VIEW" },
  // Área pessoal do membro: qualquer usuário autenticado.
  { base: "/admin/tasks/minhas", free: true },
  { base: "/admin/blog", view: "POSTS_VIEW", manage: "POSTS_MANAGE" },
  { base: "/admin/cases", view: "CASES_VIEW", manage: "CASES_MANAGE" },
  { base: "/admin/services", view: "SERVICES_VIEW", manage: "SERVICES_MANAGE" },
  { base: "/admin/partners", view: "PARTNERS_VIEW", manage: "PARTNERS_MANAGE" },
  { base: "/admin/indicadores", view: "INDICATORS_VIEW", manage: "INDICATORS_MANAGE" },
  { base: "/admin/galeria", view: "GALLERY_VIEW", manage: "GALLERY_MANAGE" },
  { base: "/admin/arquivos", anyOf: ["FILES_VIEW", "PEOPLE_DOCS_VIEW", "DOCUMENTS_VIEW"] },
  { base: "/admin/google-drive", anyOf: ["DRIVE_VIEW", "DRIVE_CONNECTION_MANAGE"] },
  { base: "/admin/members", view: "MEMBERS_VIEW", manage: "MEMBERS_MANAGE" },
  { base: "/admin/diretorias", view: "DIRECTORATES_VIEW", manage: "DIRECTORATES_MANAGE" },
  { base: "/admin/projetos", view: "PROJECTS_VIEW", manage: "PROJECTS_MANAGE" },
  { base: "/admin/clientes", view: "CLIENTS_VIEW", manage: "CLIENTS_MANAGE" },
  { base: "/admin/contratos", view: "CONTRACTS_VIEW", manage: "CONTRACTS_MANAGE" },
  { base: "/admin/faturas", view: "CONTRACTS_VIEW", manage: "CONTRACTS_MANAGE" },
  { base: "/admin/despesas", view: "EXPENSES_VIEW", manage: "EXPENSES_MANAGE" },
  { base: "/admin/tasks/projetos", view: "TASKS_VIEW", projetos: true },
  { base: "/admin/tasks/fixas", view: "TASKS_VIEW", requiresManage: true, manage: "TASKS_MANAGE" },
  { base: "/admin/tasks/issues", view: "TASKS_VIEW", projetos: true },
  { base: "/admin/tasks/pull-requests", view: "TASKS_VIEW", projetos: true },
  { base: "/admin/tasks", view: "TASKS_VIEW", manage: "TASKS_MANAGE" },
  { base: "/admin/produtividade", view: "PRODUCTIVITY_VIEW" },
  { base: "/admin/users", view: "USERS_VIEW", manage: "USERS_MANAGE" },
  { base: "/admin/gamificacao/parametros", view: "GAMIFICATION_CRITERIA_MANAGE" },
  { base: "/admin/gamificacao/lancamentos", view: "GAMIFICATION_VIEW", manage: "GAMIFICATION_MANAGE" },
  { base: "/admin/gamificacao/resultados", view: "GAMIFICATION_VIEW" },
  { base: "/admin/contacts", view: "CONTACTS_VIEW", manage: "CONTACTS_MANAGE" },
  { base: "/admin/auditoria", view: "AUDIT_VIEW" },
];

function canAccessPath(
  pathname: string,
  hasPermission: (permission: string) => boolean,
  canAccessProjetos: boolean
) {
  const rule = permissionRules.find(
    (item) => pathname === item.base || pathname.startsWith(`${item.base}/`)
  );
  if (!rule) return true;
  if (rule.free) return true;
  if (rule.projetos && !canAccessProjetos) return false;
  if (rule.requiresManage && rule.manage && !hasPermission(rule.manage)) {
    return false;
  }

  const isManagePath =
    pathname.endsWith("/new") ||
    pathname.endsWith("/novo") ||
    pathname.endsWith("/edit") ||
    pathname.endsWith("/editar") ||
    pathname.endsWith("/invite") ||
    pathname.endsWith("/attach");

  if (isManagePath && rule.manage) {
    return hasPermission(rule.manage);
  }
  if (rule.anyOf) {
    return rule.anyOf.some(hasPermission);
  }
  return !rule.view || hasPermission(rule.view);
}

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const { hasPermission, canAccessProjetos } = useAuth();
  const canAccess = canAccessPath(
    location.pathname,
    hasPermission,
    canAccessProjetos
  );

  useEffect(() => {
    if (!sidebarOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [sidebarOpen]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
    }

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    recordRecentNavPage(location.pathname, location.search);
  }, [location.pathname, location.search]);

  return (
    <div className="flex min-h-screen bg-admin-bg text-admin-text">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          onMenu={() => setSidebarOpen(true)}
          onSearch={() => setPaletteOpen(true)}
        />
        <main className="flex-1 overflow-x-hidden">
          <ErrorBoundary key={location.pathname} scope="admin">
            {canAccess ? <Outlet /> : <AccessDenied />}
          </ErrorBoundary>
        </main>
      </div>

      {paletteOpen && (
        <AdminCommandPalette onClose={() => setPaletteOpen(false)} />
      )}
    </div>
  );
}
