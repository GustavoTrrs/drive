import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { toAppErrorDetails } from "@/lib/appError";
import {
  createTaskColumn,
  deleteTaskColumn,
  getTaskColumns,
  reorderTaskColumns,
  taskColumnCategories,
  updateTaskColumn,
  type TaskColumn,
  type TaskColumnCategory,
} from "@/services/tasks.service";

type DraftColumn = {
  key: string;
  id: number | null;
  nome: string;
  cor: string;
  categoria: TaskColumnCategory;
  wipLimit: string;
  removed?: boolean;
};

function toDraft(column: TaskColumn): DraftColumn {
  return {
    key: `c-${column.id}`,
    id: column.id,
    nome: column.nome,
    cor: column.cor ?? "#6366F1",
    categoria: column.categoria,
    wipLimit: column.wipLimit ? String(column.wipLimit) : "",
  };
}

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
};

export function TaskColumnsModal({ isOpen, onClose, onSaved }: Props) {
  const [columns, setColumns] = useState<DraftColumn[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    getTaskColumns()
      .then((data) => {
        if (active) {
          setColumns(data.map(toDraft));
          setDeletedIds([]);
        }
      })
      .catch(() => {
        if (active) toast.error("Não foi possível carregar as colunas.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  function updateColumn(key: string, patch: Partial<DraftColumn>) {
    setColumns((current) =>
      current.map((column) => (column.key === key ? { ...column, ...patch } : column))
    );
  }

  function moveColumn(index: number, direction: -1 | 1) {
    setColumns((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addColumn() {
    setColumns((current) => [
      ...current,
      {
        key: `new-${Date.now()}`,
        id: null,
        nome: "Nova coluna",
        cor: "#8B5CF6",
        categoria: "TODO",
        wipLimit: "",
      },
    ]);
  }

  function removeColumn(key: string) {
    setColumns((current) => {
      const target = current.find((column) => column.key === key);
      if (target?.id) {
        setDeletedIds((ids) => [...new Set([...ids, target.id as number])]);
      }
      return current.filter((column) => column.key !== key);
    });
  }

  async function save() {
    const visible = columns;
    if (visible.length === 0) {
      toast.error("O quadro precisa ter pelo menos uma coluna.");
      return;
    }
    if (visible.some((column) => !column.nome.trim())) {
      toast.error("Todas as colunas precisam de um nome.");
      return;
    }

    setSaving(true);
    try {
      for (const id of deletedIds) {
        await deleteTaskColumn(id);
      }

      const ids: number[] = [];
      for (const column of visible) {
        const payload = {
          nome: column.nome.trim(),
          cor: column.cor,
          categoria: column.categoria,
          ordem: ids.length,
          wipLimit: column.wipLimit ? Number(column.wipLimit) : null,
        };
        if (column.id) {
          await updateTaskColumn(column.id, payload);
          ids.push(column.id);
        } else {
          const created = await createTaskColumn(payload);
          ids.push(created.id);
        }
      }

      await reorderTaskColumns(ids);
      toast.success("Colunas atualizadas.");
      onSaved();
      onClose();
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível salvar as colunas.").message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Configurar colunas" width="3xl">
      <div className="space-y-3">
        <p className="text-sm text-brand-950/70 dark:text-white/70">
          Renomeie, reordene, limite o WIP ou crie novas colunas. A categoria define o
          status usado nas métricas.
        </p>

        {loading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-admin bg-brand-blue-50/60 dark:bg-admin-surface-hover"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {columns.map((column, index) => (
                <div
                  key={column.key}
                  className="grid grid-cols-1 items-center gap-2 rounded-admin border border-brand-blue-100 p-2 dark:border-admin-border sm:grid-cols-[28px_minmax(0,1fr)_100px_150px_90px_70px]"
                >
                  <input
                    type="color"
                    value={column.cor}
                    onChange={(event) => updateColumn(column.key, { cor: event.target.value })}
                    aria-label={`Cor de ${column.nome}`}
                    className="h-8 w-8 cursor-pointer rounded border border-brand-blue-100 bg-white p-0.5 dark:border-admin-border dark:bg-admin-surface"
                  />
                  <Input
                    value={column.nome}
                    onChange={(event) => updateColumn(column.key, { nome: event.target.value })}
                    disabled={saving}
                    aria-label="Nome da coluna"
                    className={adminInputClasses}
                  />
                  <select
                    value={column.categoria}
                    onChange={(event) =>
                      updateColumn(column.key, {
                        categoria: event.target.value as TaskColumnCategory,
                      })
                    }
                    disabled={saving}
                    aria-label="Categoria da coluna"
                    className={adminSelectClasses}
                  >
                    {Object.entries(taskColumnCategories).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <Input
                    value={column.wipLimit}
                    onChange={(event) =>
                      updateColumn(column.key, {
                        wipLimit: event.target.value.replace(/\D/g, ""),
                      })
                    }
                    placeholder="WIP"
                    disabled={saving}
                    aria-label="Limite de WIP"
                    className={adminInputClasses}
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveColumn(index, -1)}
                      disabled={index === 0 || saving}
                      aria-label="Mover para cima"
                      className="flex size-8 items-center justify-center rounded-admin text-brand-950/60 hover:bg-brand-blue-50 disabled:opacity-30 dark:text-white/60 dark:hover:bg-admin-surface-hover"
                    >
                      <ArrowUp className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveColumn(index, 1)}
                      disabled={index === columns.length - 1 || saving}
                      aria-label="Mover para baixo"
                      className="flex size-8 items-center justify-center rounded-admin text-brand-950/60 hover:bg-brand-blue-50 disabled:opacity-30 dark:text-white/60 dark:hover:bg-admin-surface-hover"
                    >
                      <ArrowDown className="size-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeColumn(column.key)}
                    disabled={saving}
                    aria-label={`Excluir coluna ${column.nome}`}
                    className="flex size-8 items-center justify-center rounded-admin text-brand-950/60 hover:bg-red-50 hover:text-red-600 dark:text-white/60 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={addColumn}
          disabled={saving || loading}
          className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
        >
          <Plus className="size-4" />
          Adicionar coluna
        </Button>

        <div className="flex justify-end gap-2 border-t border-brand-blue-100 pt-3 dark:border-admin-border">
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
            onClick={() => void save()}
            disabled={saving || loading}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : "Salvar colunas"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
