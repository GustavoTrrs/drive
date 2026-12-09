import { ChevronRight, FolderOpen, HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FileFolder } from "@/services/files.service";

type FileBreadcrumbProps = {
  items: FileFolder[];
  rootLabel?: string | null;
  onNavigate: (folderId: number | null) => void;
};

export function FileBreadcrumb({
  items,
  rootLabel = "Arquivos",
  onNavigate,
}: FileBreadcrumbProps) {
  return (
    <nav
      aria-label="Caminho de pastas"
      className="flex items-center gap-1 overflow-x-auto rounded-admin border border-brand-blue-100 bg-white px-3 py-2 text-sm shadow-card dark:border-admin-border dark:bg-admin-surface"
    >
      {rootLabel !== null && (
        <button
          type="button"
          onClick={() => onNavigate(null)}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded px-1.5 py-1 font-medium transition-colors",
            items.length === 0
              ? "text-brand-blue dark:text-brand-200"
              : "text-brand-950/70 hover:bg-brand-blue-50 dark:text-white/70 dark:hover:bg-admin-surface-hover"
          )}
        >
          {items.length === 0 ? (
            <FolderOpen className="size-4" />
          ) : (
            <HardDrive className="size-4" />
          )}
          {rootLabel}
        </button>
      )}

      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={item.id} className="flex shrink-0 items-center gap-1">
            {(rootLabel !== null || index > 0) && (
              <ChevronRight className="size-3.5 text-brand-950/35 dark:text-white/35" />
            )}
            <button
              type="button"
              onClick={() => onNavigate(item.id)}
              className={cn(
                "max-w-[180px] truncate rounded px-1.5 py-1 transition-colors",
                isLast
                  ? "font-semibold text-brand-950 dark:text-white"
                  : "text-brand-950/70 hover:bg-brand-blue-50 dark:text-white/70 dark:hover:bg-admin-surface-hover"
              )}
            >
              {item.nome}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
