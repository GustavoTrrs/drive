import { useEffect, useState } from "react";
import {
  CalendarClock,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat,
  Trash2,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { toAppErrorDetails } from "@/lib/appError";
import { cn } from "@/lib/utils";
import {
  deleteTaskRecurrence,
  generateTaskRecurrenceNow,
  getTaskColumns,
  getTaskMembers,
  getTaskRecurrences,
  recurrenceFrequencies,
  setTaskRecurrenceActive,
  taskCategories,
  weekDays,
  type TaskColumn,
  type TaskMember,
  type TaskRecurrence,
} from "@/services/tasks.service";
import { getPublicDirectorates } from "@/services/directorates.service";
import type { Directorate } from "@/services/members.service";
import { TasksTabs } from "./components/TasksTabs";
import { TaskRecurrenceModal } from "./components/TaskRecurrenceModal";

function fmtDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

function frequenciaTexto(recurrence: TaskRecurrence) {
  if (recurrence.frequencia === "DAILY") return "Todos os dias";
  if (recurrence.frequencia === "WEEKLY") {
    const dia = weekDays.find((item) => item.value === recurrence.diaSemana);
    return `Toda ${dia?.label.toLocaleLowerCase() ?? "semana"}`;
  }
  return `Todo dia ${recurrence.diaMes}`;
}

export default function AdminTaskRecurrencesPage() {
  const [recurrences, setRecurrences] = useState<TaskRecurrence[]>([]);
  const [columns, setColumns] = useState<TaskColumn[]>([]);
  const [members, setMembers] = useState<TaskMember[]>([]);
  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TaskRecurrence | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaskRecurrence | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getTaskRecurrences(),
      getTaskColumns(),
      getTaskMembers(),
      getPublicDirectorates(),
    ])
      .then(([recorrencias, colunas, membros, diretorias]) => {
        if (!active) return;
        setRecurrences(recorrencias);
        setColumns(colunas);
        setMembers(membros);
        setDirectorates(diretorias);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  async function alternarAtivo(recurrence: TaskRecurrence) {
    setBusyId(recurrence.id);
    try {
      await setTaskRecurrenceActive(recurrence.id, !recurrence.ativo);
      toast.success(
        recurrence.ativo
          ? "Tarefa fixa pausada."
          : "Tarefa fixa reativada."
      );
      setReload((value) => value + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível alterar a tarefa fixa.")
          .message
      );
    } finally {
      setBusyId(null);
    }
  }

  async function gerarAgora(recurrence: TaskRecurrence) {
    setBusyId(recurrence.id);
    try {
      await generateTaskRecurrenceNow(recurrence.id);
      toast.success("Ocorrência criada no quadro da Empresa.");
      setReload((value) => value + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível gerar a ocorrência.")
          .message
      );
    } finally {
      setBusyId(null);
    }
  }

  async function excluir() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setBusyId(id);
    try {
      await deleteTaskRecurrence(id);
      setRecurrences((current) => current.filter((item) => item.id !== id));
      setDeleteTarget(null);
      toast.success("Tarefa fixa excluída.");
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível excluir a tarefa fixa.")
          .message
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Tarefas fixas
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            Modelos que geram ocorrências automáticas no quadro da Empresa:
            postagens, alimentação do site, campanhas e rotinas das diretorias.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
        >
          <Plus className="size-4" />
          Nova tarefa fixa
        </button>
      </div>

      <TasksTabs scope="empresa" active="fixas" />

      {loading ? (
        <div className="grid gap-3 lg:grid-cols-2" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          Não foi possível carregar as tarefas fixas.{" "}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(false);
              setReload((value) => value + 1);
            }}
            className="font-semibold underline"
          >
            Tentar novamente
          </button>
        </div>
      ) : recurrences.length === 0 ? (
        <div className="rounded-admin border border-dashed border-brand-blue-200 p-12 text-center dark:border-admin-border">
          <Repeat className="mx-auto size-9 text-brand-blue/70 dark:text-brand-300" />
          <p className="mt-3 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Nenhuma tarefa fixa cadastrada
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-brand-950/70 dark:text-white/70">
            Crie um modelo para que o painel gere a tarefa automaticamente na
            frequência escolhida.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {recurrences.map((recurrence) => {
            const category = taskCategories.find(
              (item) => item.value === recurrence.category
            );
            return (
              <article
                key={recurrence.id}
                className={cn(
                  "rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface",
                  !recurrence.ativo && "opacity-70"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base font-semibold text-brand-950 dark:text-white">
                        {recurrence.title}
                      </h2>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                          recurrence.ativo
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200"
                            : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/70"
                        )}
                      >
                        {recurrence.ativo ? "Ativa" : "Pausada"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-brand-950/70 dark:text-white/70">
                      {recurrence.diretoriaNome} · {category?.label ?? recurrence.category}
                    </p>
                  </div>
                  <div className="flex shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(recurrence);
                        setFormOpen(true);
                      }}
                      disabled={busyId === recurrence.id}
                      aria-label={`Editar ${recurrence.title}`}
                      title="Editar"
                      className="flex size-8 items-center justify-center rounded-admin text-brand-950/80 hover:bg-brand-blue-50 hover:text-brand-blue disabled:opacity-50 dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void alternarAtivo(recurrence)}
                      disabled={busyId === recurrence.id}
                      aria-label={
                        recurrence.ativo
                          ? `Pausar ${recurrence.title}`
                          : `Reativar ${recurrence.title}`
                      }
                      title={recurrence.ativo ? "Pausar" : "Reativar"}
                      className="flex size-8 items-center justify-center rounded-admin text-brand-950/80 hover:bg-brand-blue-50 hover:text-brand-blue disabled:opacity-50 dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                    >
                      {recurrence.ativo ? (
                        <Pause className="size-3.5" />
                      ) : (
                        <Play className="size-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void gerarAgora(recurrence)}
                      disabled={busyId === recurrence.id || !recurrence.ativo}
                      aria-label={`Gerar agora ${recurrence.title}`}
                      title="Gerar agora"
                      className="flex size-8 items-center justify-center rounded-admin text-brand-950/80 hover:bg-brand-blue-50 hover:text-brand-blue disabled:opacity-50 dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                    >
                      <Zap className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(recurrence)}
                      disabled={busyId === recurrence.id}
                      aria-label={`Excluir ${recurrence.title}`}
                      title="Excluir"
                      className="flex size-8 items-center justify-center rounded-admin text-brand-950/80 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:text-white/90 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                {recurrence.description && (
                  <div
                    className="prose prose-sm mt-3 line-clamp-3 max-w-none text-sm leading-6 text-brand-950/80 dark:prose-invert dark:text-white/85"
                    dangerouslySetInnerHTML={{ __html: recurrence.description }}
                  />
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-brand-950/70 dark:text-white/70">
                  <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-200">
                    <Repeat className="size-3" />
                    {recurrenceFrequencies[recurrence.frequencia]}
                  </span>
                  <span>{frequenciaTexto(recurrence)}</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="size-3" />
                    Próxima: {fmtDate(recurrence.proximaGeracao)}
                  </span>
                  {recurrence.colunaNome && (
                    <span>Coluna: {recurrence.colunaNome}</span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-brand-blue-100 pt-3 text-xs text-brand-950/70 dark:border-admin-border dark:text-white/70">
                  <Users className="size-3.5" />
                  {recurrence.memberIds.length === 0 ? (
                    <span>Sem responsáveis</span>
                  ) : (
                    <span>
                      {recurrence.memberIds
                        .map(
                          (id) =>
                            members.find((member) => member.id === id)?.nome
                        )
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <TaskRecurrenceModal
          recurrence={editing}
          columns={columns}
          members={members}
          directorates={directorates}
          onClose={() => setFormOpen(false)}
          onSaved={() => setReload((value) => value + 1)}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void excluir()}
        title="Excluir tarefa fixa"
        message={`Excluir “${deleteTarget?.title}”? As ocorrências já criadas permanecem no quadro, mas nenhuma nova será gerada.`}
      />
    </div>
  );
}
