import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  adminNavGroups,
  findActiveNavItem,
  searchAdminNav,
  splitNavMatch,
  visibleNavGroups,
  type AdminNavItem,
} from "./adminNavigation";

type AdminSidebarProps = {
  open: boolean;
  onClose: () => void;
};

const OPEN_GROUPS_KEY = "d3tec:admin:nav-groups";

function readOpenGroups(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(OPEN_GROUPS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, boolean] => {
        return typeof entry[1] === "boolean";
      })
    );
  } catch {
    return {};
  }
}

function writeOpenGroups(value: Record<string, boolean>) {
  try {
    window.localStorage.setItem(OPEN_GROUPS_KEY, JSON.stringify(value));
  } catch {
    // Storage bloqueado ou cheio: a sidebar continua funcionando sem persistir.
  }
}

function NavLabel({ label, term }: { label: string; term: string }) {
  const parts = splitNavMatch(label, term);
  if (!parts) return <>{label}</>;
  return (
    <>
      {parts[0]}
      <mark className="bg-transparent font-semibold text-inherit underline decoration-admin-accent decoration-2 underline-offset-2">
        {parts[1]}
      </mark>
      {parts[2]}
    </>
  );
}

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const { hasPermission, canAccessProjetos } = useAuth();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(readOpenGroups);
  const searchRef = useRef<HTMLInputElement>(null);

  const searchActive = search.trim().length > 0;

  const activeNav = useMemo(
    () => findActiveNavItem(location.pathname, location.search),
    [location.pathname, location.search]
  );
  const activeGroup = activeNav?.group;

  const visibleGroups = useMemo(
    () => visibleNavGroups(hasPermission, canAccessProjetos),
    [hasPermission, canAccessProjetos]
  );

  const searchResults = useMemo(
    () => searchAdminNav(search, hasPermission, canAccessProjetos),
    [search, hasPermission, canAccessProjetos]
  );

  const searchGroups = useMemo(
    () =>
      adminNavGroups
        .map((group) => ({
          label: group.label,
          items: searchResults
            .filter((result) => result.group === group.label)
            .map((result) => result.item),
        }))
        .filter((group) => group.items.length > 0),
    [searchResults]
  );

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    }

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  function isGroupOpen(label: string) {
    if (searchActive) return true;
    return openGroups[label] ?? label === activeGroup;
  }

  function toggleGroup(label: string) {
    const next = { ...openGroups, [label]: !isGroupOpen(label) };
    setOpenGroups(next);
    writeOpenGroups(next);
  }

  function handleNavigate() {
    setSearch("");
    onClose();
  }

  function renderLink(item: AdminNavItem) {
    const active =
      (activeNav?.item.parentTo ?? activeNav?.item.to) === item.to;
    return (
      <Link
        key={item.to}
        to={item.to}
        onClick={handleNavigate}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        title={item.label}
        className={cn(
          "group flex items-center gap-3 rounded-admin border-l-2 px-3 py-2 text-[13px] font-medium transition-colors",
          active
            ? "border-admin-accent bg-admin-sidebar-active text-admin-sidebar-active-text"
            : "border-transparent text-admin-sidebar-text/75 hover:bg-black/5 hover:text-admin-sidebar-text dark:hover:bg-white/5"
        )}
      >
        <item.icon
          className={cn(
            "size-4 shrink-0 transition-colors",
            active
              ? "text-admin-accent"
              : "text-admin-sidebar-muted group-hover:text-admin-sidebar-text"
          )}
        />
        <span className="truncate">
          <NavLabel label={item.label} term={search} />
        </span>
      </Link>
    );
  }

  return (
    <aside
      className={cn(
        "admin-sidebar fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-admin-sidebar-border text-admin-sidebar-text shadow-lg shadow-black/5 transition-transform duration-300 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:w-64 lg:translate-x-0 lg:shadow-none dark:shadow-none",
        open ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center justify-between border-b border-admin-sidebar-border px-5 py-5">
        <Link to="/admin/home" onClick={onClose} className="flex items-center gap-2">
          <img
            src="/logoHeader.svg"
            alt="D3TEC"
            className="h-7 w-auto brightness-0 dark:brightness-100"
          />
          <span className="rounded-admin border border-admin-sidebar-border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-admin-sidebar-muted">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar menu"
          className="flex size-9 items-center justify-center rounded-admin text-admin-sidebar-muted transition-colors hover:bg-black/5 hover:text-admin-sidebar-text dark:hover:bg-white/5 lg:hidden"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="border-b border-admin-sidebar-border px-3 py-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-sidebar-muted" />
          <input
            ref={searchRef}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setSearch("");
                event.currentTarget.blur();
              }
            }}
            placeholder="Buscar página"
            aria-label="Buscar página na navegação"
            className="h-10 w-full rounded-admin border border-admin-sidebar-border bg-black/[0.03] pl-9 pr-9 text-sm text-admin-sidebar-text outline-none transition-colors placeholder:text-admin-sidebar-muted focus:border-admin-accent focus:ring-2 focus:ring-admin-accent/20 dark:bg-white/5 [&::-webkit-search-cancel-button]:hidden"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                searchRef.current?.focus();
              }}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-admin text-admin-sidebar-muted transition-colors hover:bg-black/5 hover:text-admin-sidebar-text dark:hover:bg-white/10"
            >
              <X className="size-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-admin-sidebar-border px-1.5 py-0.5 text-[10px] font-medium text-admin-sidebar-muted">
              /
            </kbd>
          )}
        </div>
      </div>

      <nav
        aria-label="Administração"
        className="admin-sidebar-scroll flex-1 overflow-y-auto px-3 py-4"
      >
        <div className="space-y-4">
          {searchActive ? (
            <>
              {searchGroups.map((group, index) => (
                <div
                  key={group.label}
                  className={cn(
                    index > 0 && "border-t border-admin-sidebar-border pt-4"
                  )}
                >
                  <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-admin-sidebar-muted">
                    {group.label}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => renderLink(item))}
                  </div>
                </div>
              ))}

              {searchGroups.length === 0 && (
                <div className="px-3 py-8 text-center">
                  <p className="text-sm font-medium text-admin-sidebar-text">
                    Nenhuma página encontrada
                  </p>
                  <p className="mt-1 text-xs text-admin-sidebar-muted">
                    Tente outro termo ou use Ctrl+K.
                  </p>
                </div>
              )}
            </>
          ) : (
            visibleGroups.map((group, index) => {
              const isOpen = isGroupOpen(group.label);
              const contentId = `admin-nav-group-${index}`;

              return (
                <div
                  key={group.label}
                  className={cn(
                    index > 0 && "border-t border-admin-sidebar-border pt-4"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.label)}
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    className="mb-1 flex w-full items-center justify-between gap-2 rounded-admin px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-admin-sidebar-muted transition-colors hover:text-admin-sidebar-text"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={cn(
                        "size-3.5 shrink-0 transition-transform duration-200",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>

                  <div id={contentId} hidden={!isOpen} className="space-y-0.5">
                    {group.items.map((item) => renderLink(item))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </nav>

      <div className="border-t border-admin-sidebar-border p-3">
        <Link
          to="/"
          onClick={onClose}
          className="group flex items-center gap-3 rounded-admin px-3 py-2.5 text-sm font-medium text-admin-sidebar-muted transition-colors hover:bg-black/5 hover:text-admin-sidebar-text dark:hover:bg-white/5"
        >
          <ExternalLink className="size-4 shrink-0" />
          <span className="flex-1">Ver site</span>
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </aside>
  );
}
