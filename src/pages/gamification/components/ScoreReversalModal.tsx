import { useState, type FormEvent } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { reverseScoreEntry, type ScoreEntry } from "@/services/gamification.service";
import { formatPoints } from "../gamification-utils";

type ScoreReversalModalProps = {
  isOpen: boolean;
  onClose: () => void;
  entry: ScoreEntry | null;
  onSuccess: () => void;
};

export function ScoreReversalModal({
  isOpen,
  onClose,
  entry,
  onSuccess,
}: ScoreReversalModalProps) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!entry) return null;

  async function handleReverse(e: FormEvent) {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Informe a justificativa do estorno.");
      return;
    }

    try {
      setSubmitting(true);
      await reverseScoreEntry(entry!.id, { reason: reason.trim() });
      toast.success("Lançamento estornado com sucesso!");
      setReason("");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Erro ao estornar lançamento.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Estornar Lançamento de Pontos" width="md">
      <form onSubmit={handleReverse} className="space-y-4">
        <div className="flex items-start gap-3 rounded-admin border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>
            O estorno anulará completamente os <strong>{formatPoints(entry.totalPoints)} pontos</strong> atribuídos a{" "}
            <strong>{entry.memberName}</strong> nesta atividade.
          </p>
        </div>

        <div className="space-y-1 rounded border border-admin-border bg-admin-bg/50 p-3 text-xs">
          <p className="text-admin-muted">
            <strong className="text-admin-text">Descrição da atividade:</strong> {entry.description}
          </p>
          <p className="text-admin-muted">
            <strong className="text-admin-text">Tipo:</strong> {entry.scoringTypeName || "Padrão"}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reversal-reason">
            Motivo do Estorno <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="reversal-reason"
            placeholder="Descreva detalhadamente a razão do estorno..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            required
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            size="sm"
            variant="destructive"
            disabled={submitting}
          >
            {submitting && <Loader2 className="mr-1.5 size-4 animate-spin" />}
            Confirmar Estorno
          </Button>
        </div>
      </form>
    </Modal>
  );
}
