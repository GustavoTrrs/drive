import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { toAppErrorDetails } from "@/lib/appError";
import {
  getPullRequestTasks,
  linkTaskToPullRequest,
  type GithubPullRequest,
} from "@/services/github.service";
import { taskStatuses, type TeamTask } from "@/services/tasks.service";

type Props = {
  pr: GithubPullRequest;
  onClose: () => void;
  onLinked: () => void;
};

export function LinkTaskModal({ pr, onClose, onLinked }: Props) {
  const [tarefas, setTarefas] = useState<TeamTask[]>([]);
  const [escolhida, setEscolhida] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let active = true;
    getPullRequestTasks(pr.id)
      .then((lista) => {
        if (active) setTarefas(lista);
      })
      .catch(() => {
        if (active) toast.error("Não foi possível carregar as tarefas.");
      })
      .finally(() => {
        if (active) setCarregando(false);
      });
    return () => {
      active = false;
    };
  }, [pr.id]);

  async function salvar() {
    if (!escolhida) return;
    setSalvando(true);
    try {
      await linkTaskToPullRequest(pr.id, Number(escolhida));
      toast.success(
        pr.merged
          ? "Tarefa vinculada e concluída pelo merge da PR."
          : "Tarefa vinculada à PR."
      );
      onLinked();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível vincular a tarefa.").message
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Vincular tarefa à PR" width="lg">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/70 dark:text-white/70">
          PR <strong>#{pr.numero}</strong> — {pr.titulo}
        </p>

        <p className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-3 py-2 text-xs text-brand-950/75 dark:border-admin-border dark:bg-admin-surface-soft dark:text-white/75">
          Se a PR já estiver <strong>merged</strong>, a tarefa escolhida vai para
          <strong> Concluída</strong> na hora.
        </p>

        <div>
          <label
            htmlFor="pr-task"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Tarefa
          </label>
          <select
            id="pr-task"
            value={escolhida}
            disabled={carregando || tarefas.length === 0}
            onChange={(event) => setEscolhida(event.target.value)}
            className="mt-1 h-10 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 disabled:opacity-60 dark:border-admin-border dark:bg-admin-surface dark:text-white"
          >
            <option value="">
              {carregando ? "Carregando…" : "Selecione…"}
            </option>
            {tarefas.map((tarefa) => (
              <option key={tarefa.id} value={tarefa.id}>
                #{tarefa.id} · {tarefa.title} ({taskStatuses[tarefa.status]})
              </option>
            ))}
          </select>
          {!carregando && tarefas.length === 0 && (
            <p className="mt-2 text-xs text-brand-950/65 dark:text-white/65">
              Nenhuma tarefa encontrada para o projeto deste repositório.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void salvar()}
            disabled={!escolhida || salvando || carregando}
            className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {salvando && <Loader2 className="size-4 animate-spin" />}
            Vincular
          </button>
        </div>
      </div>
    </Modal>
  );
}
