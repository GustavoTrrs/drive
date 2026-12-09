import { useState } from "react";
import type { FormEvent } from "react";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type NameDialogProps = {
  isOpen: boolean;
  title: string;
  label: string;
  initialValue?: string;
  confirmLabel?: string;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (name: string) => void;
};

export function NameDialog({
  isOpen,
  title,
  label,
  initialValue = "",
  confirmLabel = "Salvar",
  busy = false,
  onClose,
  onConfirm,
}: NameDialogProps) {
  const [value, setValue] = useState(initialValue);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const name = value.trim();
    if (!name) return;
    onConfirm(name);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} width="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="file-name"
            className="mb-1.5 block text-sm font-medium text-brand-950 dark:text-white"
          >
            {label}
          </label>
          <Input
            id="file-name"
            autoFocus
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={255}
            disabled={busy}
            className="h-10 rounded-admin border-brand-blue-100 dark:border-admin-border dark:bg-admin-surface-soft"
          />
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
            disabled={busy || !value.trim()}
            className="rounded-admin bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {busy ? "Salvando..." : confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
