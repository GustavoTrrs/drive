import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

export function ConfirmModal({ isOpen, onClose, onConfirm, title = "Confirmar", message = "Tem certeza que deseja excluir?" }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="flex flex-col items-center text-center py-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <p className="mb-6 text-sm text-brand-950/90 dark:text-white/90">{message}</p>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
            className="rounded-admin text-brand-950/80 dark:bg-brand-electric/15 dark:text-white dark:hover:bg-brand-electric/25"
          >
            Cancelar
          </Button>
          <Button onClick={onConfirm} className="rounded-admin bg-red-600 text-white hover:bg-red-700">
            Excluir
          </Button>
        </div>
      </div>
    </Modal>
  );
}
