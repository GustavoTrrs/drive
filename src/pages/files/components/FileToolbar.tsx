import {
  Download,
  FolderInput,
  FolderOpen,
  FolderPlus,
  LayoutGrid,
  List,
  Loader2,
  Pencil,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FileToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  canManage: boolean;
  canDelete: boolean;
  selectedType: "folder" | "file" | null;
  selectionLocked?: boolean;
  view: "grid" | "list";
  onViewChange: (view: "grid" | "list") => void;
  busy: boolean;
  uploading: boolean;
  uploadProgress: number;
  onNewFolder: () => void;
  onUpload: () => void;
  onOpen: () => void;
  onDownload: () => void;
  onRename: () => void;
  onMove: () => void;
  onDelete: () => void;
};

const actionClass =
  "rounded-admin border-brand-blue-100 text-brand-950/80 hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-white/80 dark:hover:bg-admin-surface-hover";

export function FileToolbar({
  search,
  onSearchChange,
  canManage,
  canDelete,
  selectedType,
  selectionLocked = false,
  view,
  onViewChange,
  busy,
  uploading,
  uploadProgress,
  onNewFolder,
  onUpload,
  onOpen,
  onDownload,
  onRename,
  onMove,
  onDelete,
}: FileToolbarProps) {
  const hasSelection = selectedType !== null;

  return (
    <div className="rounded-admin border border-brand-blue-100 bg-white p-3 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/50 dark:text-white/50" />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar arquivos por nome..."
            className="h-10 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white dark:placeholder:text-white/45"
          />
        </div>

        <div className="flex items-center rounded-admin border border-brand-blue-100 p-0.5 dark:border-admin-border">
          {([
            { value: "grid" as const, label: "Grade", icon: LayoutGrid },
            { value: "list" as const, label: "Lista", icon: List },
          ]).map((option) => (
            <button
              key={option.value}
              type="button"
              title={`Visualizar em ${option.label.toLowerCase()}`}
              aria-label={`Visualizar em ${option.label.toLowerCase()}`}
              aria-pressed={view === option.value}
              onClick={() => onViewChange(option.value)}
              className={cn(
                "flex size-8 items-center justify-center rounded-[4px] transition-colors",
                view === option.value
                  ? "bg-brand-blue text-white dark:bg-brand-violet"
                  : "text-brand-950/60 hover:bg-brand-blue-50 dark:text-white/60 dark:hover:bg-admin-surface-hover"
              )}
            >
              <option.icon className="size-4" />
            </button>
          ))}
        </div>

        {canManage && (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onNewFolder}
              disabled={busy || uploading}
              className={cn("h-10 gap-2 px-3", actionClass)}
            >
              <FolderPlus className="size-4" />
              <span className="hidden sm:inline">Nova pasta</span>
            </Button>

            <Button
              type="button"
              onClick={onUpload}
              disabled={busy || uploading}
              className="h-10 gap-2 rounded-admin bg-brand-blue px-3 text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              <span className="hidden sm:inline">
                {uploading ? `Enviando ${uploadProgress}%` : "Enviar"}
              </span>
            </Button>
          </>
        )}
      </div>

      {uploading && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-admin-surface-soft">
          <div
            className="h-full rounded-full bg-brand-blue transition-all dark:bg-brand-violet"
            style={{ width: `${Math.max(4, uploadProgress)}%` }}
          />
        </div>
      )}

      {hasSelection && (
        <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-brand-blue-100 pt-3 dark:border-admin-border">
          <span className="mr-1 text-xs font-medium text-brand-950/60 dark:text-white/60">
            {selectedType === "folder" ? "Pasta selecionada:" : "Arquivo selecionado:"}
          </span>

          <Button
            type="button"
            variant="ghost"
            onClick={onOpen}
            disabled={busy}
            className="h-8 gap-1.5 rounded-admin px-2 text-brand-950/75 hover:bg-brand-blue-50 dark:text-white/75 dark:hover:bg-admin-surface-hover"
          >
            <FolderOpen className="size-3.5" />
            Abrir
          </Button>

          {selectedType === "file" && (
            <Button
              type="button"
              variant="ghost"
              onClick={onDownload}
              disabled={busy}
              className="h-8 gap-1.5 rounded-admin px-2 text-brand-950/75 hover:bg-brand-blue-50 dark:text-white/75 dark:hover:bg-admin-surface-hover"
            >
              <Download className="size-3.5" />
              Baixar
            </Button>
          )}

          {canManage && (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={onRename}
                disabled={busy || selectionLocked}
                className="h-8 gap-1.5 rounded-admin px-2 text-brand-950/75 hover:bg-brand-blue-50 dark:text-white/75 dark:hover:bg-admin-surface-hover"
              >
                <Pencil className="size-3.5" />
                Renomear
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={onMove}
                disabled={busy || selectionLocked}
                className="h-8 gap-1.5 rounded-admin px-2 text-brand-950/75 hover:bg-brand-blue-50 dark:text-white/75 dark:hover:bg-admin-surface-hover"
              >
                <FolderInput className="size-3.5" />
                Mover
              </Button>
            </>
          )}

          {canDelete && (
            <Button
              type="button"
              variant="ghost"
              onClick={onDelete}
              disabled={busy || selectionLocked}
              className="h-8 gap-1.5 rounded-admin px-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              <Trash2 className="size-3.5" />
              Excluir
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
