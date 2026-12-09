import { HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/lib/fileFormat";
import type { DriveStorage } from "@/services/googleDrive.service";

/** Espaço da conta do Google Drive (uso total e o ocupado pelo módulo). */
export function DriveStorageBar({ storage }: { storage: DriveStorage }) {
  const limit = storage.limit ?? null;
  const usage = storage.usage ?? 0;
  const percent = limit ? Math.min(100, Math.round((usage / limit) * 100)) : 0;

  return (
    <div
      className="rounded-admin border border-brand-blue-100 bg-white p-3 shadow-card dark:border-admin-border dark:bg-admin-surface"
      title="Espaço da conta Google inteira (Drive, Gmail e Fotos)."
    >
      <div className="flex items-center justify-between gap-2 text-[11px] text-brand-950/60 dark:text-white/60">
        <span className="flex items-center gap-1.5 font-medium">
          <HardDrive className="size-3.5" />
          Armazenamento da conta
        </span>
        <span>
          {formatFileSize(usage)}
          {limit ? ` de ${formatFileSize(limit)}` : " · sem limite"}
        </span>
      </div>
      {limit !== null && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-admin-surface-soft">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              percent >= 90
                ? "bg-red-500"
                : percent >= 75
                  ? "bg-amber-500"
                  : "bg-brand-blue dark:bg-brand-violet"
            )}
            style={{ width: `${Math.max(2, percent)}%` }}
          />
        </div>
      )}
      <p className="mt-2 text-[11px] text-brand-950/50 dark:text-white/50">
        {storage.available != null && `${formatFileSize(storage.available)} livres · `}
        Arquivos do sistema: {formatFileSize(storage.moduleUsage)}
      </p>
    </div>
  );
}
