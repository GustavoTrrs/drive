import { useState } from "react";
import { ArrowLeftRight, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import {
  AdminField,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { toAppErrorDetails } from "@/lib/appError";
import {
  categoriesForType,
  moveTaskType,
  type TaskCategory,
  type TaskType,
  type TeamTask,
} from "@/services/tasks.service";
import type { Directorate } from "@/services/members.service";

type Props = {
  task: TeamTask;
  directorates: Directorate[];
  onClose: () => void;
  onMoved: (task: TeamTask) => void;
};

export function TaskMoveModal({ task, directorates, onClose, onMoved }: Props) {
  const destino: TaskType = task.tipo === "EMPRESA" ? "PROJETOS" : "EMPRESA";
  const categorias = categoriesForType(destino);
  const [category, setCategory] = useState<TaskCategory>(categorias[0].value);
  const [diretoriaId, setDiretoriaId] = useState(
    task.diretoriaId ? String(task.diretoriaId) : ""
  );
  const [saving, setSaving] = useState(false);

  async function mover() {
    if (destino === "EMPRESA" && !diretoriaId) {
      toast.error("Selecione a diretoria de destino.");
      return;
    }
    setSaving(true);
    try {
      const atualizada = await moveTaskType(task.id, {
        tipo: destino,
        category,
        diretoriaId: destino === "EMPRESA" ? Number(diretoriaId) : null,
      });
      toast.success(
        destino === "EMPRESA"
          ? "Tarefa movida para a Empresa."
          : "Tarefa movida para Projetos."
      );
      onMoved(atualizada);
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível mover a tarefa.").message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Mover para ${destino === "EMPRESA" ? "Empresa" : "Projetos"}`}
      width="md"
    >
      <div className="space-y-4">
        <div className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/50 p-3 dark:border-admin-border dark:bg-admin-surface-soft">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-950 dark:text-white">
            <ArrowLeftRight className="size-4" />
            {task.title}
          </p>
          <p className="mt-1 text-xs text-brand-950/70 dark:text-white/70">
            A tarefa sai deste quadro e passa a aparecer em{" "}
            {destino === "EMPRESA" ? "Tarefas da Empresa" : "Tarefas de Projetos"}.
          </p>
        </div>

        <AdminField icon={ArrowLeftRight} label="Nova categoria">
          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as TaskCategory)
            }
            disabled={saving}
            className={adminSelectClasses}
          >
            {categorias.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>

        {destino === "EMPRESA" && (
          <AdminField icon={ArrowLeftRight} label="Diretoria">
            <select
              value={diretoriaId}
              onChange={(event) => setDiretoriaId(event.target.value)}
              disabled={saving}
              className={adminSelectClasses}
            >
              <option value="">Selecione a diretoria</option>
              {directorates.map((diretoria) => (
                <option key={diretoria.id} value={diretoria.id}>
                  {diretoria.nome}
                </option>
              ))}
            </select>
          </AdminField>
        )}

        {destino === "EMPRESA" && (
          <div className="flex gap-2 rounded-admin border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>
              Projeto e repositório serão removidos. Se houver issue vinculada,
              o link fica como histórico e a sincronização para.
            </p>
          </div>
        )}

        {task.githubIssueNumber && destino === "PROJETOS" && (
          <p className="text-xs text-brand-950/70 dark:text-white/70">
            A issue #{task.githubIssueNumber} continua vinculada à tarefa.
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saving}
            className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => void mover()}
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Movendo..." : "Mover tarefa"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
