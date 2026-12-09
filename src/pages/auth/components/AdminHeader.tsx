import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Seo } from "@/components/seo/Seo";
import { findActiveNavItem } from "./adminNavigation";

type AdminHeaderProps = {
  onMenu: () => void;
  onSearch: () => void;
};

const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

export function AdminHeader({ onMenu, onSearch }: AdminHeaderProps) {
  const { user, logout } = useAuth();
  const { isDark, toggle: toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const activeNav = findActiveNavItem(location.pathname, location.search);
  const pageLabel = activeNav?.item.label ?? "Painel";
  const pageGroup = activeNav?.group;

  async function handleLogout() {
    // Sai da área protegida antes de limpar a sessão, para que o
    // redirecionamento automático não sobrescreva a tela de despedida.
    navigate("/admin/sessao-encerrada", { replace: true });
    await logout();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-4 border-b border-admin-border bg-admin-surface/95 px-4 backdrop-blur-xl sm:px-6">
      <Seo
        title={activeNav ? `${pageLabel} | Painel | D3TEC` : "Painel | D3TEC"}
        noindex
      />
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Abrir menu"
          className="flex size-9 shrink-0 items-center justify-center rounded-admin text-admin-muted hover:bg-admin-surface-soft hover:text-admin-text lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-1.5 text-sm sm:flex"
        >
          <Link
            to="/admin/home"
            className="text-admin-muted transition-colors hover:text-admin-accent"
          >
            Painel
          </Link>
          <ChevronRight className="size-3.5 text-admin-muted/60" />
          {pageGroup && (
            <>
              <span className="text-admin-muted">
                {pageGroup}
              </span>
              <ChevronRight className="size-3.5 text-admin-muted/60" />
            </>
          )}
          <span className="font-medium text-admin-text">
            {pageLabel}
          </span>
        </nav>

        <span className="truncate font-heading text-base font-semibold text-admin-text sm:hidden">
          {pageLabel}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={onSearch}
          aria-label="Buscar página"
          aria-keyshortcuts="Control+K Meta+K"
          title={`Buscar página (${isMac ? "⌘K" : "Ctrl+K"})`}
          className="hidden h-9 items-center gap-2 rounded-admin border border-admin-border px-2.5 text-xs font-medium text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-text sm:flex"
        >
          <Search className="size-3.5" />
          <span className="hidden md:inline">Buscar página</span>
          <kbd className="ml-1 hidden rounded border border-admin-border px-1.5 py-0.5 text-[10px] md:inline">
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </button>

        <button
          type="button"
          onClick={onSearch}
          aria-label="Buscar página"
          title="Buscar página"
          className="flex size-9 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-accent sm:hidden"
        >
          <Search className="size-4" />
        </button>

        <Link
          to="/"
          className="hidden items-center gap-1.5 rounded-admin px-3 py-2 text-sm font-medium text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-accent sm:flex"
        >
          <ExternalLink className="size-3.5" />
          Ver site
        </Link>

        <button
          type="button"
          onClick={(event) =>
            toggleTheme({ x: event.clientX, y: event.clientY })
          }
          aria-label={
            isDark ? "Alternar para modo claro" : "Alternar para modo escuro"
          }
          title={isDark ? "Modo claro" : "Modo escuro"}
          className="flex size-9 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-accent"
        >
          <span
            key={isDark ? "sun" : "moon"}
            className="theme-icon-pop flex size-4 items-center justify-center"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </span>
        </button>

        <div className="ml-1 flex items-center gap-2 border-l border-admin-border pl-2 sm:pl-3">
          <Link
            to="/admin/perfil"
            aria-label="Abrir meu perfil"
            title="Meu perfil"
            className="flex items-center gap-2 rounded-admin px-1 py-1 transition-colors hover:bg-admin-surface-soft"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-admin-surface-soft text-xs font-bold uppercase text-admin-accent">
              {user?.name?.charAt(0) ?? <User className="size-4" />}
            </span>
            <div className="hidden min-w-0 md:block">
              <p className="max-w-[130px] truncate text-xs font-semibold text-admin-text">
                {user?.name || "Admin"}
              </p>
              <p className="max-w-[150px] truncate text-[10px] text-admin-muted">
                {user?.email}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sair"
            title="Sair"
            className="flex size-9 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
