import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { TextEditor } from "@/components/shared/TextEditor";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createTaskFromIssue,
  type GithubIssue,
} from "@/services/github.service";
import {
  projectCategories,
  taskPriorities,
  type TaskCategory,
  type TaskPriority,
} from "@/services/tasks.service";

type Props = {
  issue: GithubIssue;
  onClose: () => void;
  onCreated: () => void;
};

function categoriaInicial(issue: GithubIssue): TaskCategory {
  const labels = issue.labels.map((label) => label.toLowerCase());
  if (labels.includes("frontend")) return "PROJECT_FRONTEND";
  if (labels.includes("design")) return "PROJECT_DESIGN";
  return "PROJECT_BACKEND";
}

function prioridadeInicial(issue: GithubIssue): TaskPriority {
  const labels = issue.labels.map((label) => label.toLowerCase());
  if (labels.includes("prioridade:alta")) return "ALTA";
  if (labels.includes("prioridade:baixa")) return "BAIXA";
  return "MEDIA";
}

function descricaoInicial(issue: GithubIssue): string {
  const corpo = issue.body?.trim() ?? "";
  const link = issue.url ? `Issue: ${issue.url}` : "";
  if (corpo && link) return `${corpo}\n\n${link}`;
  return corpo || link;
}

export function CreateTaskFromIssueModal({ issue, onClose, onCreated }: Props) {
  const [title, setTitle] = useState(issue.titulo);
  const [description, setDescription] = useState(() => descricaoInicial(issue));
  const [category, setCategory] = useState<TaskCategory>(() =>
    categoriaInicial(issue)
  );
  const [prioridade, setPrioridade] = useState<TaskPriority>(() =>
    prioridadeInicial(issue)
  );
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!title.trim()) {
      toast.error("Informe o título da tarefa.");
      return;
    }

    setSalvando(true);
    try {
      await createTaskFromIssue(issue.id, {
        title: title.trim(),
        description: description.trim(),
        category,
        tipo: "PROJETOS",
        status: "TODO",
        prioridade,
        projetoId: null,
      });
      toast.success("Tarefa criada e vinculada à issue.");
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
    <Modal isOpen onClose={onClose} title="Criar tarefa a partir da issue" width="lg">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/70 dark:text-white/70">
          Issue <strong>#{issue.numero}</strong> de <strong>{issue.repo}</strong>.
          O projeto é vinculado pelo repositório e os responsáveis da issue viram
          responsáveis da tarefa quando têm link GitHub.
        </p>

        <div>
          <label
            htmlFor="issue-task-title"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Título
          </label>
          <Input
            id="issue-task-title"
            value={title}
            maxLength={160}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1"
          />
        </div>

        <div>
          <label
            htmlFor="issue-task-description"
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
              htmlFor="issue-task-category"
              className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
            >
              Categoria
            </label>
            <select
              id="issue-task-category"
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
              htmlFor="issue-task-priority"
              className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
            >
              Prioridade
            </label>
            <select
              id="issue-task-priority"
              value={prioridade}
              onChange={(event) =>
                setPrioridade(event.target.value as TaskPriority)
              }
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
