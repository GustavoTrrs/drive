import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { TextEditor } from "@/components/shared/TextEditor";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createTaskFromPullRequest,
  type GithubPullRequest,
} from "@/services/github.service";
import {
  projectCategories,
  taskPriorities,
  type TaskCategory,
  type TaskPriority,
} from "@/services/tasks.service";

type Props = {
  pr: GithubPullRequest;
  onClose: () => void;
  onCreated: () => void;
};

export function CreateTaskFromPullRequestModal({ pr, onClose, onCreated }: Props) {
  const [title, setTitle] = useState(pr.titulo);
  const [description, setDescription] = useState(pr.url ? `PR: ${pr.url}` : "");
  const [category, setCategory] = useState<TaskCategory>("PROJECT_BACKEND");
  const [prioridade, setPrioridade] = useState<TaskPriority>("MEDIA");
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!title.trim()) {
      toast.error("Informe o título da tarefa.");
      return;
    }

    setSalvando(true);
    try {
      await createTaskFromPullRequest(pr.id, {
        title: title.trim(),
        description: description.trim(),
        category,
        tipo: "PROJETOS",
        status: "TODO",
        prioridade,
        projetoId: null,
      });
      toast.success("Tarefa criada e vinculada à PR.");
      onCreated();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível criar a tarefa.").message
      );
    } finally {
      setSalvando(false);
    }
  }

  const fieldClasses =
    "h-10 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white";

  return (
    <Modal isOpen onClose={onClose} title="Criar tarefa a partir da PR" width="lg">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/70 dark:text-white/70">
          PR <strong>#{pr.numero}</strong> de <strong>{pr.repo}</strong>. O projeto é
          vinculado automaticamente pelo repositório; o autor vira responsável se
          estiver mapeado.
        </p>

        <div>
          <label
            htmlFor="pr-task-title"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Título
          </label>
          <Input
            id="pr-task-title"
            value={title}
            maxLength={160}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1"
          />
        </div>

        <div>
          <label
            htmlFor="pr-task-description"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Descrição
          </label>
          <TextEditor
            value={description}
            onChange={setDescription}
            minHeight={120}
            variant="compact"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pr-task-category"
              className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
            >
              Categoria
            </label>
            <select
              id="pr-task-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as TaskCategory)}
              className={`mt-1 ${fieldClasses}`}
            >
              {projectCategories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="pr-task-priority"
              className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
            >
              Prioridade
            </label>
            <select
              id="pr-task-priority"
              value={prioridade}
              onChange={(event) => setPrioridade(event.target.value as TaskPriority)}
              className={`mt-1 ${fieldClasses}`}
            >
              {Object.entries(taskPriorities).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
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
            disabled={salvando}
            className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {salvando ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            Criar tarefa
          </button>
        </div>
      </div>
    </Modal>
  );
}
