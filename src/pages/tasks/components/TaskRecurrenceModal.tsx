import { useMemo, useState } from "react";
import { CalendarClock, Building2, Repeat, Search, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { TextEditor } from "@/components/shared/TextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdminField,
  adminInputClasses,
  adminSelectClasses,
} from "@/pages/auth/components/AdminFormPage";
import { cn } from "@/lib/utils";
import { textLength } from "@/lib/html";
import { toAppErrorDetails } from "@/lib/appError";
import {
  categoriesForType,
  createTaskRecurrence,
  recurrenceFrequencies,
  taskPriorities,
  updateTaskRecurrence,
  weekDays,
  type RecurrenceFrequency,
  type TaskCategory,
  type TaskColumn,
  type TaskMember,
  type TaskPriority,
  type TaskRecurrence,
  type TaskRecurrencePayload,
} from "@/services/tasks.service";
import type { Directorate } from "@/services/members.service";

type Props = {
  recurrence?: TaskRecurrence | null;
  columns: TaskColumn[];
  members: TaskMember[];
  directorates: Directorate[];
  onClose: () => void;
  onSaved: () => void;
};

function hoje() {
  return new Date().toISOString().slice(0, 10);
}

export function TaskRecurrenceModal({
  recurrence,
  columns,
  members,
  directorates,
  onClose,
  onSaved,
}: Props) {
  const categorias = categoriesForType("EMPRESA");
  const todoColumn =
    columns.find((column) => column.categoria === "TODO") ?? columns[0];

  const [form, setForm] = useState<TaskRecurrencePayload>(() => ({
    title: recurrence?.title ?? "",
    description: recurrence?.description ?? "",
    category: recurrence?.category ?? categorias[0].value,
    diretoriaId: recurrence?.diretoriaId ?? 0,
    prioridade: recurrence?.prioridade ?? "MEDIA",
    frequencia: recurrence?.frequencia ?? "WEEKLY",
    diaSemana: recurrence?.diaSemana ?? 5,
    diaMes: recurrence?.diaMes ?? 1,
    inicio: recurrence?.inicio ?? hoje(),
    colunaId: recurrence?.colunaId ?? todoColumn?.id ?? null,
    ativo: recurrence?.ativo ?? true,
    memberIds: recurrence?.memberIds ?? [],
  }));
  const [saving, setSaving] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");

  const selectedMembers = useMemo(
    () => members.filter((member) => form.memberIds.includes(member.id)),
    [members, form.memberIds]
  );
  const filteredMembers = useMemo(() => {
    const term = memberSearch.trim().toLocaleLowerCase();
    if (!term) return members;
    return members.filter((member) =>
      `${member.nome} ${member.email} ${member.cargo ?? ""}`
        .toLocaleLowerCase()
        .includes(term)
    );
  }, [members, memberSearch]);

  function update<K extends keyof TaskRecurrencePayload>(
    field: K,
    value: TaskRecurrencePayload[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleMember(member: TaskMember) {
    update(
      "memberIds",
      form.memberIds.includes(member.id)
        ? form.memberIds.filter((id) => id !== member.id)
        : [...form.memberIds, member.id]
    );
  }

  async function salvar() {
    if (!form.title.trim()) {
      toast.error("Informe o título da tarefa fixa.");
      return;
    }
    if (!form.diretoriaId) {
      toast.error("Selecione a diretoria.");
      return;
    }
    if (!form.inicio) {
      toast.error("Informe a data de início.");
      return;
    }
    if (form.frequencia === "WEEKLY" && !form.diaSemana) {
      toast.error("Escolha o dia da semana.");
      return;
    }
    if (form.frequencia === "MONTHLY" && !form.diaMes) {
      toast.error("Escolha o dia do mês.");
      return;
    }

    setSaving(true);
    try {
      if (recurrence) {
        await updateTaskRecurrence(recurrence.id, form);
        toast.success("Tarefa fixa atualizada.");
      } else {
        await createTaskRecurrence(form);
        toast.success("Tarefa fixa criada.");
      }
      onSaved();
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar a tarefa fixa.")
          .message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={recurrence ? "Editar tarefa fixa" : "Nova tarefa fixa"}
      width="3xl"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 rounded-admin border border-violet-200 bg-violet-50/60 px-3 py-2 dark:border-violet-500/30 dark:bg-violet-500/10">
          <Repeat className="size-4 text-violet-700 dark:text-violet-200" />
          <p className="text-xs text-violet-900 dark:text-violet-100">
            O modelo gera uma ocorrência no quadro da Empresa na frequência
            escolhida. Editar o modelo não altera ocorrências já criadas.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-4">
            <AdminField icon={Repeat} label="Título">
              <Input
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="Ex.: Postar no Instagram"
                maxLength={160}
                disabled={saving}
                className={adminInputClasses}
              />
            </AdminField>

            <AdminField icon={Repeat} label="Descrição">
              <TextEditor
                value={form.description}
                onChange={(html) => update("description", html)}
                minHeight={150}
                disabled={saving}
                variant="compact"
              />
              <span className="mt-1 block text-right text-[11px] text-brand-950/50 dark:text-white/50">
                {textLength(form.description)}/20000
              </span>
            </AdminField>

            <div className="grid gap-3 sm:grid-cols-2">
              <AdminField icon={Building2} label="Diretoria">
                <select
                  value={form.diretoriaId || ""}
                  onChange={(event) =>
                    update(
                      "diretoriaId",
                      event.target.value ? Number(event.target.value) : 0
                    )
                  }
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

              <AdminField icon={Repeat} label="Categoria">
                <select
                  value={form.category}
                  onChange={(event) =>
                    update("category", event.target.value as TaskCategory)
                  }
                  disabled={saving}
                  className={adminSelectClasses}
                >
                  {categorias.map((categoria) => (
                    <option key={categoria.value} value={categoria.value}>
                      {categoria.label}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField icon={CalendarClock} label="Início">
                <Input
                  type="date"
                  value={form.inicio}
                  onChange={(event) => update("inicio", event.target.value)}
                  disabled={saving}
                  className={adminInputClasses}
                />
              </AdminField>

              <AdminField icon={Repeat} label="Frequência">
                <select
                  value={form.frequencia}
                  onChange={(event) =>
                    update(
                      "frequencia",
                      event.target.value as RecurrenceFrequency
                    )
                  }
                  disabled={saving}
                  className={adminSelectClasses}
                >
                  {Object.entries(recurrenceFrequencies).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </select>
              </AdminField>

              {form.frequencia === "WEEKLY" && (
                <AdminField icon={CalendarClock} label="Dia da semana">
                  <select
                    value={form.diaSemana ?? 5}
                    onChange={(event) =>
                      update("diaSemana", Number(event.target.value))
                    }
                    disabled={saving}
                    className={adminSelectClasses}
                  >
                    {weekDays.map((day) => (
                      <option key={day.value} value={day.value}>
                        {day.label}
                      </option>
                    ))}
                  </select>
                </AdminField>
              )}

              {form.frequencia === "MONTHLY" && (
                <AdminField icon={CalendarClock} label="Dia do mês">
                  <select
                    value={form.diaMes ?? 1}
                    onChange={(event) =>
                      update("diaMes", Number(event.target.value))
                    }
                    disabled={saving}
                    className={adminSelectClasses}
                  >
                    {Array.from({ length: 28 }, (_, index) => index + 1).map(
                      (day) => (
                        <option key={day} value={day}>
                          Dia {day}
                        </option>
                      )
                    )}
                  </select>
                </AdminField>
              )}

              <AdminField icon={Repeat} label="Coluna inicial">
                <select
                  value={form.colunaId ?? ""}
                  onChange={(event) =>
                    update(
                      "colunaId",
                      event.target.value ? Number(event.target.value) : null
                    )
                  }
                  disabled={saving}
                  className={adminSelectClasses}
                >
                  {columns.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.nome}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField icon={Repeat} label="Prioridade">
                <select
                  value={form.prioridade}
                  onChange={(event) =>
                    update("prioridade", event.target.value as TaskPriority)
                  }
                  disabled={saving}
                  className={adminSelectClasses}
                >
                  {Object.entries(taskPriorities).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </AdminField>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-brand-950 dark:text-white">
              <input
                type="checkbox"
                checked={form.ativo ?? true}
                onChange={(event) => update("ativo", event.target.checked)}
                disabled={saving}
                className="size-4 rounded border-brand-blue-200 text-brand-blue focus:ring-brand-blue/30"
              />
              Ativa (gera novas ocorrências)
            </label>
          </div>

          <aside className="space-y-3 rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-200">
              <Users className="size-3.5" />
              Responsáveis
            </div>

            {selectedMembers.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selectedMembers.map((member) => (
                  <span
                    key={member.id}
                    className="inline-flex max-w-full items-center gap-1 rounded-full bg-brand-blue-50 px-2 py-0.5 text-[11px] font-semibold text-brand-950 dark:bg-brand-electric/10 dark:text-white"
                  >
                    <span className="truncate">
                      {member.nome || member.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleMember(member)}
                      disabled={saving}
                      aria-label={`Remover ${member.nome}`}
                      className="text-brand-950/50 hover:text-red-600 disabled:opacity-50 dark:text-white/50 dark:hover:text-red-400"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <label className="relative block">
              <span className="sr-only">Buscar membro</span>
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-brand-950/50 dark:text-white/50" />
              <Input
                value={memberSearch}
                onChange={(event) => setMemberSearch(event.target.value)}
                placeholder="Buscar pessoa"
                disabled={saving}
                className="h-8 rounded-admin border-brand-blue-100 bg-white pl-8 text-xs text-brand-950 placeholder:text-brand-950/50 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
              />
            </label>

            <div className="max-h-72 space-y-0.5 overflow-y-auto pr-1">
              {filteredMembers.map((member) => {
                const checked = form.memberIds.includes(member.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleMember(member)}
                    disabled={saving}
                    aria-pressed={checked}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-admin border px-2 py-1.5 text-left text-sm transition-colors",
                      checked
                        ? "border-brand-blue bg-brand-blue-50 text-brand-950 dark:border-brand-electric/50 dark:bg-brand-electric/10 dark:text-white"
                        : "border-transparent text-brand-950/80 hover:bg-brand-blue-50/60 dark:text-white/80 dark:hover:bg-admin-surface-hover"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded border",
                        checked
                          ? "border-brand-blue bg-brand-blue text-white dark:border-brand-electric dark:bg-brand-electric"
                          : "border-brand-blue-200 dark:border-white/30"
                      )}
                    >
                      {checked && <span className="text-[10px] leading-none">✓</span>}
                    </span>
                    <span className="min-w-0 flex-1 truncate">
                      {member.nome || member.email}
                    </span>
                  </button>
                );
              })}
              {filteredMembers.length === 0 && (
                <p className="px-1 py-1 text-[11px] text-brand-950/50 dark:text-white/50">
                  Ninguém encontrado.
                </p>
              )}
            </div>
          </aside>
        </div>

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
            onClick={() => void salvar()}
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : recurrence ? "Salvar alterações" : "Criar tarefa fixa"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
