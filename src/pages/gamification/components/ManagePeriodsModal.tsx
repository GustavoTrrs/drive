import { useState, type FormEvent } from "react";
import { AlertCircle, Calendar, CheckCircle2, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  closeScoringPeriod,
  createScoringPeriod,
  deleteScoringPeriod,
  type ScoringPeriod,
} from "@/services/gamification.service";
import { formatDate } from "../gamification-utils";

type ManagePeriodsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  periods: ScoringPeriod[];
  onPeriodChange: () => void;
  canManage: boolean;
};

export function ManagePeriodsModal({
  isOpen,
  onClose,
  periods,
  onPeriodChange,
  canManage,
}: ManagePeriodsModalProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [closingId, setClosingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState("");

  const activePeriod = periods.find((p) => p.status === "OPEN");

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !startsOn || !endsOn) {
      toast.error("Preencha todos os campos do ciclo.");
      return;
    }

    if (new Date(endsOn) < new Date(startsOn)) {
      toast.error("A data de término não pode ser anterior à data de início.");
      return;
    }

    try {
      setSubmitting(true);
      const criado = await createScoringPeriod({
        name: name.trim(),
        startsOn,
        endsOn,
      });
      const tarefas = criado.pontuacoesAutomaticas ?? 0;
      const prs = criado.prsAutomaticas ?? 0;
      const partes = [
        tarefas > 0 ? `${tarefas} tarefa(s)` : null,
        prs > 0 ? `${prs} PR(s)` : null,
      ].filter(Boolean);
      toast.success(
        partes.length > 0
          ? `Ciclo criado · ${partes.join(" e ")} pontuada(s).`
          : "Ciclo criado com sucesso!"
      );
      setName("");
      setStartsOn("");
      setEndsOn("");
      setShowCreateForm(false);
      onPeriodChange();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Erro ao criar ciclo.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClosePeriod(id: number, periodName: string) {
    if (
      !window.confirm(
        `Tem certeza que deseja encerrar o ciclo "${periodName}"? Nenhum novo lançamento poderá ser feito nele.`
      )
    ) {
      return;
    }

    try {
      setClosingId(id);
      await closeScoringPeriod(id);
      toast.success(`Ciclo "${periodName}" encerrado com sucesso.`);
      onPeriodChange();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Erro ao encerrar ciclo.";
      toast.error(msg);
    } finally {
      setClosingId(null);
    }
  }

  async function handleDeletePeriod(id: number, periodName: string) {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir o ciclo "${periodName}"? Esta ação não pode ser desfeita.`
      )
    ) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteScoringPeriod(id);
      toast.success(`Ciclo "${periodName}" excluído com sucesso.`);
      onPeriodChange();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Erro ao excluir ciclo.";
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Gerenciamento de Ciclos" width="2xl">
      <div className="space-y-6">
        {/* Status banner */}
        {activePeriod ? (
          <div className="flex items-start justify-between gap-4 rounded-admin border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                  Ciclo Ativo: {activePeriod.name}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Vigência: {formatDate(activePeriod.startsOn)} até {formatDate(activePeriod.endsOn)}
                </p>
              </div>
            </div>
            {canManage && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleClosePeriod(activePeriod.id, activePeriod.name)}
                disabled={closingId === activePeriod.id}
                className="shrink-0"
              >
                {closingId === activePeriod.id ? (
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                ) : (
                  <Lock className="mr-1.5 size-4" />
                )}
                Encerrar Ciclo
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-admin border border-amber-500/30 bg-amber-500/10 p-4 text-amber-800 dark:text-amber-200">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Nenhum ciclo de pontuação aberto no momento</p>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Para permitir que os membros pontuem, abra um novo ciclo de vigência.
              </p>
            </div>
          </div>
        )}

        {/* Action to create */}
        {canManage && !showCreateForm && (
          <Button
            onClick={() => setShowCreateForm(true)}
            className="w-full bg-brand-violet hover:bg-brand-violet/90 text-white"
          >
            <Plus className="mr-2 size-4" />
            Abrir Novo Ciclo
          </Button>
        )}

        {/* Form create */}
        {canManage && showCreateForm && (
          <form
            onSubmit={handleCreate}
            className="rounded-admin border border-admin-border bg-admin-surface p-4 space-y-4 shadow-sm"
          >
            <h4 className="font-heading font-semibold text-sm text-admin-text">
              Cadastrar Novo Ciclo
            </h4>
            <div className="space-y-1.5">
              <Label htmlFor="period-name">Nome do Ciclo</Label>
              <Input
                id="period-name"
                placeholder="Ex: Ciclo 2026.1 ou 1º Semestre 2026"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="period-start">Data de Início</Label>
                <Input
                  id="period-start"
                  type="date"
                  value={startsOn}
                  onChange={(e) => setStartsOn(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="period-end">Data de Término</Label>
                <Input
                  id="period-end"
                  type="date"
                  value={endsOn}
                  onChange={(e) => setEndsOn(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCreateForm(false)}
                disabled={submitting}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-brand-violet hover:bg-brand-violet/90 text-white"
                disabled={submitting}
              >
                {submitting && <Loader2 className="mr-1.5 size-4 animate-spin" />}
                Salvar e Abrir Ciclo
              </Button>
            </div>
          </form>
        )}

        {/* History of periods */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-admin-muted">
            Histórico de Ciclos
          </h4>
          <div className="divide-y divide-admin-border rounded-admin border border-admin-border bg-admin-surface max-h-64 overflow-y-auto">
            {periods.length === 0 ? (
              <p className="p-4 text-center text-xs text-admin-muted">
                Nenhum ciclo cadastrado até o momento.
              </p>
            ) : (
              periods.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3.5 text-sm hover:bg-admin-bg/40 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-admin-text">{p.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                          p.status === "OPEN"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-gray-500/15 text-gray-600 dark:text-gray-400"
                        }`}
                      >
                        {p.status === "OPEN" ? "Aberto" : "Encerrado"}
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-admin-muted">
                      <Calendar className="size-3" />
                      {formatDate(p.startsOn)} até {formatDate(p.endsOn)}
                    </p>
                  </div>
                  {canManage && (
                    <div className="flex items-center gap-1">
                      {p.status === "OPEN" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleClosePeriod(p.id, p.name)}
                          disabled={closingId === p.id || deletingId === p.id}
                          className="text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-500/10"
                        >
                          {closingId === p.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            "Encerrar"
                          )}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeletePeriod(p.id, p.name)}
                        disabled={deletingId === p.id || closingId === p.id}
                        title="Excluir Ciclo"
                        className="text-xs text-red-600 hover:text-red-700 hover:bg-red-500/10 p-2"
                      >
                        {deletingId === p.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
