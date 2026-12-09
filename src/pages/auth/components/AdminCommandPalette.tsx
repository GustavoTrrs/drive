import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  adminNavGroups,
  adminNavItemIndex,
  canSeeNavItem,
  readRecentNavPages,
  searchAdminNav,
  splitNavMatch,
  visibleNavGroups,
  type AdminNavItem,
} from "./adminNavigation";

type AdminCommandPaletteProps = {
  onClose: () => void;
};

type PaletteEntry = {
  item: AdminNavItem;
  group: string;
};

const SUGGESTED_PATHS = [
  "/admin/home",
  "/admin/projetos",
  "/admin/tasks",
  "/admin/members",
  "/admin/financeiro",
  "/admin/clientes",
];

function PaletteLabel({ label, term }: { label: string; term: string }) {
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

export function AdminCommandPalette({ onClose }: AdminCommandPaletteProps) {
  const navigate = useNavigate();
  const { hasPermission, canAccessProjetos } = useAuth();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const isSearching = query.trim().length > 0;

  const recentEntries = useMemo<PaletteEntry[]>(() => {
    return readRecentNavPages()
      .map((to) => adminNavItemIndex.get(to))
      .filter((entry): entry is PaletteEntry => Boolean(entry))
      .filter((entry) =>
        canSeeNavItem(hasPermission, entry.item, canAccessProjetos)
      );
  }, [hasPermission, canAccessProjetos]);

  const suggestions = useMemo<PaletteEntry[]>(() => {
    const visible = visibleNavGroups(hasPermission, canAccessProjetos).flatMap((group) =>
      group.items.map((item) => ({ item, group: group.label }))
    );
    const preferred = SUGGESTED_PATHS.flatMap((to) => {
      const found = visible.find((entry) => entry.item.to === to);
      return found ? [found] : [];
    });
    const remaining = visible.filter(
      (entry) => !SUGGESTED_PATHS.includes(entry.item.to)
    );
    return [...preferred, ...remaining].slice(0, 6);
  }, [hasPermission, canAccessProjetos]);

  const ordered = useMemo<PaletteEntry[]>(() => {
    if (!isSearching) {
      return recentEntries.length > 0 ? recentEntries : suggestions;
    }
    const results = searchAdminNav(query, hasPermission, canAccessProjetos);
    return adminNavGroups.flatMap((group) =>
      results
        .filter((result) => result.group === group.label)
        .map((result) => ({ item: result.item, group: result.group }))
    );
  }, [isSearching, recentEntries, suggestions, query, hasPermission, canAccessProjetos]);

  const currentIndex =
    ordered.length === 0 ? 0 : Math.min(activeIndex, ordered.length - 1);
  const currentEntry = ordered[currentIndex];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    node?.scrollIntoView({ block: "nearest" });
  }, [currentIndex, ordered.length]);

  function go(entry: PaletteEntry) {
    navigate(entry.item.to);
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (ordered.length > 0) {
        setActiveIndex((index) => (Math.min(index, ordered.length - 1) + 1) % ordered.length);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (ordered.length > 0) {
        setActiveIndex(
          (index) =>
            (Math.min(index, ordered.length - 1) - 1 + ordered.length) %
            ordered.length
        );
      }
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (currentEntry) go(currentEntry);
    }
  }

  const sectionLabel = isSearching
    ? null
    : recentEntries.length > 0
      ? "Acessos recentes"
      : "Acesso rápido";

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/50 p-4 pt-[10vh] backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar página"
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-admin border border-admin-border bg-admin-surface shadow-2xl shadow-black/20"
      >
        <div className="flex items-center gap-3 border-b border-admin-border px-4">
          <Search className="size-5 shrink-0 text-admin-muted" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder="Buscar página, grupo ou assunto..."
            aria-label="Buscar página"
            aria-controls="admin-command-results"
            aria-activedescendant={
              currentEntry ? `admin-command-item-${currentIndex}` : undefined
            }
            className="h-14 min-w-0 flex-1 bg-transparent text-sm text-admin-text outline-none placeholder:text-admin-muted"
          />
          <kbd className="shrink-0 rounded border border-admin-border px-1.5 py-0.5 text-[10px] font-medium text-admin-muted">
            Esc
          </kbd>
        </div>

        <div
          id="admin-command-results"
          ref={listRef}
          role="listbox"
          aria-label="Resultados da busca"
          className="max-h-[60vh] overflow-y-auto p-2"
        >
          {ordered.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-admin-text">
                Nenhuma página encontrada
              </p>
              <p className="mt-1 text-xs text-admin-muted">
                Tente outro termo, como “faturas”, “membros” ou “arquivos”.
              </p>
            </div>
          ) : (
            <>
              {sectionLabel && (
                <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-admin-muted">
                  {sectionLabel}
                </p>
              )}

              {ordered.map((entry, index) => {
                const previous = ordered[index - 1];
                const showGroupHeader =
                  isSearching && (!previous || previous.group !== entry.group);
                const active = index === currentIndex;

                return (
                  <Fragment key={entry.item.to}>
                    {showGroupHeader && (
                      <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-admin-muted">
                        {entry.group}
                      </p>
                    )}
                    <button
                      type="button"
                      id={`admin-command-item-${index}`}
                      role="option"
                      aria-selected={active}
                      data-active={active}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => go(entry)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-admin px-3 py-2.5 text-left transition-colors",
                        active
                          ? "bg-admin-surface-soft text-admin-text"
                          : "text-admin-text/80 hover:bg-admin-surface-soft"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-admin",
                          active
                            ? "bg-admin-accent/15 text-admin-accent"
                            : "bg-admin-surface-soft text-admin-muted"
                        )}
                      >
                        <entry.item.icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        <PaletteLabel label={entry.item.label} term={query} />
                      </span>
                      {!isSearching && (
                        <span className="shrink-0 text-[11px] text-admin-muted">
                          {entry.group}
                        </span>
                      )}
                    </button>
                  </Fragment>
                );
              })}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-admin-border px-4 py-2 text-[11px] text-admin-muted">
          <span>↑ ↓ navegar</span>
          <span>Enter abrir</span>
          <span>Esc fechar</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
