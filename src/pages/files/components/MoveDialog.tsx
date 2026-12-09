import { useState } from "react";
import type { FormEvent } from "react";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";

export type MoveTarget = {
  id: number;
  nome: string;
  depth: number;
};

type MoveDialogProps = {
  isOpen: boolean;
  title: string;
  targets: MoveTarget[];
  currentFolderId: number | null;
  rootLabel?: string | null;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (folderId: number | null) => void;
};

export function MoveDialog({
  isOpen,
  title,
  targets,
  currentFolderId,
  rootLabel = "Arquivos (raiz)",
  busy = false,
  onClose,
  onConfirm,
}: MoveDialogProps) {
  const [value, setValue] = useState(
    currentFolderId ? String(currentFolderId) : ""
  );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onConfirm(value ? Number(value) : null);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} width="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="move-target"
            className="mb-1.5 block text-sm font-medium text-brand-950 dark:text-white"
          >
            Mover para
          </label>
          <select
            id="move-target"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            disabled={busy}
            className="h-10 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white"
          >
            {rootLabel !== null && (
              <option value="">{rootLabel}</option>
            )}
            {targets.map((target) => (
              <option key={target.id} value={target.id}>
                {"\u00A0".repeat(target.depth * 3)}
                {target.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={busy}
            className="rounded-admin"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={busy}
            className="rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {busy ? "Movendo..." : "Mover"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
