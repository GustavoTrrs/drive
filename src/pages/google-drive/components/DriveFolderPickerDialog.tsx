import { useMemo, useState } from "react";
import { Folder, HardDrive, Loader2 } from "lucide-react";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDriveFolderTree } from "@/hooks/useGoogleDrive";
import type { DriveFolderNode } from "@/services/googleDrive.service";

type Props = {
  isOpen: boolean;
  title: string;
  confirmLabel: string;
  busyLabel: string;
  /** Pasta onde o item está hoje (null = raiz). */
  currentFolderId: string | null;
  /** Pastas que não podem ser destino (o próprio item e seus descendentes). */
  excludedId?: string | null;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (folderId: string | null) => void;
};

type FlatFolder = { id: string; name: string; depth: number };

function flatten(nodes: DriveFolderNode[], excludedId: string | null, depth = 0, out: FlatFolder[] = []) {
  for (const node of nodes) {
    if (node.id === excludedId) continue;
    out.push({ id: node.id, name: node.name, depth });
    flatten(node.children ?? [], excludedId, depth + 1, out);
  }
  return out;
}

const ROOT = "__root__";

export function DriveFolderPickerDialog({
  isOpen,
  title,
  confirmLabel,
  busyLabel,
  currentFolderId,
  excludedId = null,
  busy = false,
  onClose,
  onConfirm,
}: Props) {
  const tree = useDriveFolderTree(isOpen);
  const [value, setValue] = useState<string>(currentFolderId ?? ROOT);
  const folders = useMemo(() => flatten(tree.data ?? [], excludedId), [tree.data, excludedId]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} width="md">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/70 dark:text-white/70">Escolha a pasta de destino:</p>

        <div
          role="radiogroup"
          aria-label="Pasta de destino"
          className="max-h-72 overflow-y-auto rounded-admin border border-brand-blue-100 dark:border-admin-border"
        >
          {tree.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-brand-950/60 dark:text-white/60">
              <Loader2 className="size-4 animate-spin" />
              Carregando pastas...
            </div>
          ) : (
            [{ id: ROOT, name: "Google Drive (raiz)", depth: 0 }, ...folders.map((f) => ({ ...f, depth: f.depth + 1 }))].map(
              (folder) => {
                const selected = value === folder.id;
                const isRoot = folder.id === ROOT;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={busy}
                    onClick={() => setValue(folder.id)}
                    style={{ paddingLeft: `${12 + folder.depth * 18}px` }}
                    className={cn(
                      "flex w-full items-center gap-2 border-b border-brand-blue-50 py-2 pr-3 text-left text-sm last:border-b-0 dark:border-admin-border/60",
                      selected
                        ? "bg-brand-blue-50 font-medium text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
                        : "text-brand-950/85 hover:bg-brand-blue-50/60 dark:text-white/85 dark:hover:bg-admin-surface-hover"
                    )}
                  >
                    {isRoot ? (
                      <HardDrive className="size-4 shrink-0" />
                    ) : (
                      <Folder className="size-4 shrink-0 text-brand-blue dark:text-brand-electric" />
                    )}
                    <span className="truncate">{folder.name}</span>
                    {(folder.id === (currentFolderId ?? ROOT)) && (
                      <span className="ml-auto shrink-0 text-[11px] text-brand-950/45 dark:text-white/45">
                        pasta atual
                      </span>
                    )}
                  </button>
                );
              }
            )
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={busy} className="rounded-admin">
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => onConfirm(value === ROOT ? null : value)}
            disabled={busy || tree.isLoading}
            className="rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {busy ? busyLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
