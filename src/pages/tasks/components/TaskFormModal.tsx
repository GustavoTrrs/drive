import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  CalendarClock,
  ChevronDown,
  CircleDot,
  FolderKanban,
  GitBranch,
  Search,
  Tag,
  Users,
  X,
} from "lucide-react";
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
import { toAppErrorDetails } from "@/lib/appError";
import { textLength } from "@/lib/html";
import { MemberGithubBadge } from "./MemberGithubBadge";
import {
  assignMember,
  categoriesForType,
  createTask,
  getTaskRepos,
  getTaskScoringOptions,
  taskPriorities,
  unassignMember,
  updateTask,
  type TaskCategory,
  type TaskColumn,
  type TaskMember,
  type TaskPriority,
  type TaskRepo,
  type TaskScoringOption,
  type TaskStatus,
  type TaskType,
  type TeamTask,
} from "@/services/tasks.service";
import type { ProjectSummary } from "@/services/projects.service";
import type { Directorate } from "@/services/members.service";

type FormState = {
  title: string;
  description: string;
  tipo: TaskType;
  category: TaskCategory;
  diretoriaId: string;
  prioridade: TaskPriority;
  prazo: string;
  projetoId: string;
  colunaId: string;
  memberIds: number[];
  criarIssueGithub: boolean;
  repoFullName: string;
  scoringTypeId: string;
};

function statusOfColumn(column?: TaskColumn | null): TaskStatus {
  if (!column) return "TODO";
  if (column.categoria === "DONE") return "DONE";
  if (column.categoria === "IN_PROGRESS") return "IN_PROGRESS";
  return "TODO";
}

function initialState(
  task: TeamTask | null | undefined,
  tipo: TaskType,
  columns: TaskColumn[],
  defaultColumnId?: number | null
): FormState {
  if (task) {
    return {
      title: task.title,
      description: task.description ?? "",
      tipo: task.tipo,
      category: task.category,
      diretoriaId: task.diretoriaId ? String(task.diretoriaId) : "",
      prioridade: task.prioridade ?? "MEDIA",
      prazo: task.prazo ?? "",
      projetoId: task.projetoId ? String(task.projetoId) : "",
      colunaId: task.colunaId ? String(task.colunaId) : "",
      memberIds: task.memberIds ?? [],
      criarIssueGithub: false,
      repoFullName: task.repoFullName ?? "",
      scoringTypeId: task.scoringTypeId ? String(task.scoringTypeId) : "",
    };
  }
  const primeiraCategoria = categoriesForType(tipo)[0]?.value;
  return {
    title: "",
    description: "",
    tipo,
    category: primeiraCategoria ?? "MARKETING",
    diretoriaId: "",
    prioridade: "MEDIA",
    prazo: "",
    projetoId: "",
    colunaId: defaultColumnId
      ? String(defaultColumnId)
      : columns[0]
        ? String(columns[0].id)
        : "",
    memberIds: [],
    criarIssueGithub: false,
    repoFullName: "",
    scoringTypeId: "",
  };
}

type Props = {
  isOpen: boolean;
  tipo: TaskType;
  onClose: () => void;
  task?: TeamTask | null;
  defaultColumnId?: number | null;
  columns: TaskColumn[];
  members: TaskMember[];
  projects: ProjectSummary[];
  directorates: Directorate[];
  onSaved: (task: TeamTask) => void;
};

const chipBase =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-50";

export function TaskFormModal({
  isOpen,
  tipo,
  onClose,
  task,
  defaultColumnId,
  columns,
  members,
  projects,
  directorates,
  onSaved,
}: Props) {
  const [form, setForm] = useState<FormState>(() =>
    initialState(task, tipo, columns, defaultColumnId)
  );
  const [saving, setSaving] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [showOtherMembers, setShowOtherMembers] = useState(false);
  const [repos, setRepos] = useState<TaskRepo[]>([]);
  const [scoringOptions, setScoringOptions] = useState<TaskScoringOption[]>([]);
  const [defaultScoringId, setDefaultScoringId] = useState<number | null>(null);

  const isProjeto = form.tipo === "PROJETOS";
  const categorias = categoriesForType(form.tipo);
  const columnFixed = !task && Boolean(defaultColumnId);

  useEffect(() => {
    if (!isOpen || !isProjeto) return;
    let active = true;
    getTaskRepos()
      .then((data) => {
        if (active) setRepos(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isOpen, isProjeto]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    getTaskScoringOptions()
      .then((data) => {
        if (!active) return;
        setScoringOptions(data.options);
        setDefaultScoringId(data.defaultId);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isOpen]);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectCategory(category: TaskCategory) {
    setForm((current) => ({ ...current, category }));
    if (!isProjeto) {
      setShowOtherMembers(true);
    }
  }

  function toggleMember(member: TaskMember) {
    update(
      "memberIds",
      form.memberIds.includes(member.id)
        ? form.memberIds.filter((id) => id !== member.id)
        : [...form.memberIds, member.id]
    );
  }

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

  const projectMembers = filteredMembers.filter((member) => member.emProjetos);
  const otherMembers = filteredMembers.filter((member) => !member.emProjetos);
  const revealOtherMembers =
    showOtherMembers || !isProjeto || memberSearch.trim().length > 0;
  const noGithubAssignee =
    form.criarIssueGithub &&
    isProjeto &&
    !selectedMembers.some((member) => member.temGithub);
  const column = columns.find((item) => item.id === Number(form.colunaId));
  const defaultScoring = scoringOptions.find(
    (option) => option.id === defaultScoringId
  );

  async function save() {
    if (!form.title.trim()) {
      toast.error("Informe o título da tarefa.");
      return;
    }
    if (!form.colunaId) {
      toast.error("Selecione a coluna da tarefa.");
      return;
    }
    if (form.tipo === "EMPRESA" && !form.diretoriaId) {
      toast.error("Selecione a diretoria da tarefa.");
      return;
    }

    const criarIssue =
      isProjeto && !task?.githubIssueNumber && form.criarIssueGithub;
    if (criarIssue && !form.repoFullName) {
      setAdvancedOpen(true);
      toast.error("Escolha o repositório da issue.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      tipo: form.tipo,
      category: form.category,
      diretoriaId:
        form.tipo === "EMPRESA" ? Number(form.diretoriaId) : null,
      status: statusOfColumn(column),
      colunaId: Number(form.colunaId),
      projetoId:
        form.tipo === "PROJETOS" && form.projetoId
          ? Number(form.projetoId)
          : null,
      prazo: form.prazo || null,
      prioridade: form.prioridade,
      criarIssueGithub: criarIssue,
      repoFullName:
        form.tipo === "PROJETOS" ? form.repoFullName || null : null,
      scoringTypeId: form.scoringTypeId ? Number(form.scoringTypeId) : null,
    };

    setSaving(true);
    try {
      const saved = task
        ? await updateTask(task.id, payload)
        : await createTask(payload);

      // Sincroniza a equipe da tarefa.
      const before = new Set(task?.memberIds ?? []);
      const after = new Set(form.memberIds);
      const add = [...after].filter((id) => !before.has(id));
      const remove = [...before].filter((id) => !after.has(id));
      await Promise.all([
        ...add.map((id) => assignMember(saved.id, id)),
        ...remove.map((id) => unassignMember(saved.id, id)),
      ]);

      toast.success(task ? "Tarefa atualizada." : "Tarefa criada.");
      onSaved(saved);
      onClose();
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível salvar a tarefa.").message);
    } finally {
      setSaving(false);
    }
  }

  function renderMemberButton(member: TaskMember) {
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
        <span className="min-w-0 flex-1 truncate">{member.nome || member.email}</span>
        {member.temGithub && <MemberGithubBadge />}
      </button>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        task
          ? "Editar tarefa"
          : isProjeto
            ? "Nova tarefa de Projetos"
            : "Nova tarefa da Empresa"
      }
      width="3xl"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
              isProjeto
                ? "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200"
            )}
          >
            {isProjeto ? "Projetos / GitHub" : "Empresa"}
          </span>
          <span className="text-xs text-brand-950/60 dark:text-white/60">
            {isProjeto
              ? "Projeto, repositório e issue são opcionais."
              : "Tarefa operacional de uma diretoria."}
          </span>
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_270px]">
          {/* Coluna principal: título e descrição, como uma issue. */}
          <div className="space-y-4">
            <AdminField icon={CircleDot} label="Título" htmlFor="task-title">
              <Input
                id="task-title"
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder={
                  isProjeto
                    ? "Ex.: Criar a página do projeto"
                    : "Ex.: Postar no Instagram na sexta"
                }
                maxLength={160}
                disabled={saving}
                className={cn(adminInputClasses, "text-base font-medium")}
              />
            </AdminField>

            <AdminField
              icon={Tag}
              label="Descrição"
              htmlFor="task-description"
            >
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

            <AdminField
              icon={CalendarClock}
              label="Prazo"
              htmlFor="task-deadline"
            >
              <Input
                id="task-deadline"
                type="date"
                value={form.prazo}
                onChange={(event) => update("prazo", event.target.value)}
                disabled={saving}
                className={adminInputClasses}
              />
            </AdminField>
          </div>

          {/* Barra lateral: responsáveis e etiquetas. */}
          <aside className="space-y-4">
            <section className="rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-200">
                <Users className="size-3.5" />
                Responsáveis
              </div>

              {selectedMembers.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1">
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

              <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
                <div>
                  <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-950/50 dark:text-white/50">
                    Projetos
                  </p>
                  <div className="space-y-0.5">
                    {projectMembers.map(renderMemberButton)}
                    {projectMembers.length === 0 && (
                      <p className="px-1 py-1 text-[11px] text-brand-950/50 dark:text-white/50">
                        Ninguém encontrado.
                      </p>
                    )}
                  </div>
                </div>

                {revealOtherMembers ? (
                  <div>
                    <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-950/50 dark:text-white/50">
                      Outros
                    </p>
                    <div className="space-y-0.5">
                      {otherMembers.map(renderMemberButton)}
                      {otherMembers.length === 0 && (
                        <p className="px-1 py-1 text-[11px] text-brand-950/50 dark:text-white/50">
                          Ninguém encontrado.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  otherMembers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowOtherMembers(true)}
                      className="w-full rounded-admin border border-dashed border-brand-blue-200 px-2 py-1.5 text-[11px] font-semibold text-brand-blue hover:bg-brand-blue-50/60 dark:border-admin-border dark:text-brand-300 dark:hover:bg-white/5"
                    >
                      Mostrar outros {otherMembers.length} membro(s)
                    </button>
                  )
                )}
              </div>
            </section>

            <section className="rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-200">
                <Tag className="size-3.5" />
                Etiquetas
              </div>

              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-950/50 dark:text-white/50">
                Categoria
              </p>
              <div className="flex flex-wrap gap-1">
                {categorias.map((category) => (
                  <button
                    key={category.value}
                    type="button"
                    onClick={() => selectCategory(category.value)}
                    disabled={saving}
                    aria-pressed={form.category === category.value}
                    className={cn(
                      chipBase,
                      form.category === category.value
                        ? "border-brand-blue bg-brand-blue text-white dark:border-brand-violet dark:bg-brand-violet"
                        : "border-brand-blue-100 text-brand-950/80 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white/80 dark:hover:bg-white/5"
                    )}
                  >
                    {category.label}
                  </button>
                ))}
              </div>

              <p className="mb-1 mt-3 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-950/50 dark:text-white/50">
                Prioridade
              </p>
              <div className="flex flex-wrap gap-1">
                {Object.entries(taskPriorities).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => update("prioridade", value as TaskPriority)}
                    disabled={saving}
                    aria-pressed={form.prioridade === value}
                    className={cn(
                      chipBase,
                      form.prioridade === value
                        ? value === "ALTA"
                          ? "border-red-500 bg-red-500 text-white"
                          : value === "MEDIA"
                            ? "border-amber-500 bg-amber-500 text-white"
                            : "border-slate-500 bg-slate-500 text-white"
                        : "border-brand-blue-100 text-brand-950/80 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white/80 dark:hover:bg-white/5"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-2 rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-200">
                <Award className="size-3.5" />
                Pontuação ao concluir
              </div>
              <select
                aria-label="Pontuação ao concluir"
                value={form.scoringTypeId}
                onChange={(event) =>
                  update("scoringTypeId", event.target.value)
                }
                disabled={saving || scoringOptions.length === 0}
                className={adminSelectClasses}
              >
                <option value="">
                  {defaultScoring
                    ? `Padrão de Parâmetros — ${defaultScoring.basePoints} pts`
                    : "Padrão de Parâmetros"}
                </option>
                {scoringOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name} — {option.basePoints} pts
                  </option>
                ))}
              </select>
              <p className="text-[11px] leading-4 text-brand-950/55 dark:text-white/55">
                Vale para Empresa e Projetos. Sem escolha, usa o tipo padrão de
                Parâmetros.
              </p>
            </section>

            {!isProjeto && (
              <section className="space-y-2 rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-200">
                  <FolderKanban className="size-3.5" />
                  Diretoria
                </div>
                <select
                  aria-label="Diretoria"
                  value={form.diretoriaId}
                  onChange={(event) =>
                    update("diretoriaId", event.target.value)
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
              </section>
            )}

            <section className="space-y-2 rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-200">
                <FolderKanban className="size-3.5" />
                Onde entra
              </div>
              {columnFixed ? (
                <p className="text-sm text-brand-950 dark:text-white">
                  Será criada em{" "}
                  <span className="font-semibold">
                    {column?.nome ?? "primeira coluna"}
                  </span>
                </p>
              ) : (
                <select
                  aria-label="Coluna"
                  value={form.colunaId}
                  onChange={(event) => update("colunaId", event.target.value)}
                  disabled={saving}
                  className={adminSelectClasses}
                >
                  {columns.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nome}
                    </option>
                  ))}
                </select>
              )}
            </section>
          </aside>
        </div>

        {/* Mais opções: projeto, repositório e automação. */}
        {isProjeto && (
        <div className="rounded-admin border border-brand-blue-100 dark:border-admin-border">
          <button
            type="button"
            onClick={() => setAdvancedOpen((open) => !open)}
            aria-expanded={advancedOpen}
            className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-semibold text-brand-950 dark:text-white"
          >
            <span className="inline-flex items-center gap-2">
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  advancedOpen && "rotate-180"
                )}
              />
              Mais opções
            </span>
            {!advancedOpen && (
              <span className="truncate text-[11px] font-medium text-brand-950/50 dark:text-white/50">
                {[
                  projects.find((p) => String(p.id) === form.projetoId)?.nome,
                  form.repoFullName,
                ]
                  .filter(Boolean)
                  .join(" · ") || "projeto, repositório e issue"}
              </span>
            )}
          </button>

          {advancedOpen && (
            <div className="grid grid-cols-1 gap-3 border-t border-brand-blue-100 p-3 dark:border-admin-border sm:grid-cols-2">
              <AdminField icon={FolderKanban} label="Projeto" htmlFor="task-project">
                <select
                  id="task-project"
                  value={form.projetoId}
                  onChange={(event) => update("projetoId", event.target.value)}
                  disabled={saving}
                  className={adminSelectClasses}
                >
                  <option value="">Sem projeto</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.nome}
                    </option>
                  ))}
                </select>
              </AdminField>

              {isProjeto && (
                <AdminField
                  icon={GitBranch}
                  label="Repositório da issue"
                  htmlFor="task-repo"
                  className="sm:col-span-2"
                >
                  <select
                    id="task-repo"
                    value={form.repoFullName}
                    onChange={(event) => update("repoFullName", event.target.value)}
                    disabled={saving || Boolean(task?.githubIssueNumber)}
                    className={adminSelectClasses}
                  >
                    <option value="">Sem repositório</option>
                    {repos.map((repo) => (
                      <option key={repo.fullName} value={repo.fullName}>
                        {repo.fullName}
                        {repo.teamName ? ` — ${repo.teamName}` : ""}
                      </option>
                    ))}
                  </select>
                  {task?.githubIssueNumber ? (
                    <span className="mt-1 block text-[11px] text-brand-950/60 dark:text-white/60">
                      O repositório não pode mudar enquanto a tarefa tiver uma
                      issue vinculada.
                    </span>
                  ) : (
                    repos.length === 0 && (
                      <span className="mt-1 block text-[11px] text-brand-950/60 dark:text-white/60">
                        Nenhum repositório sincronizado. Sincronize os times do
                        GitHub para escolher um.
                      </span>
                    )
                  )}
                </AdminField>
              )}

              {isProjeto && !task?.githubIssueNumber && (
                <div className="sm:col-span-2">
                  <label className="flex items-start gap-3 rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 p-3 dark:border-admin-border dark:bg-admin-surface-soft">
                    <input
                      type="checkbox"
                      checked={form.criarIssueGithub}
                      onChange={(event) =>
                        update("criarIssueGithub", event.target.checked)
                      }
                      disabled={saving}
                      className="mt-0.5 size-4 rounded border-brand-blue-200 text-brand-blue focus:ring-brand-blue/30"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-brand-950 dark:text-white">
                        <CircleDot className="size-4" />
                        Criar issue no GitHub
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-brand-950/70 dark:text-white/70">
                        Publica a tarefa no repositório escolhido. Só membros com
                        GitHub vinculado recebem a issue.
                      </span>
                      {noGithubAssignee && (
                        <span className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                          Nenhum responsável tem GitHub: a issue será criada sem
                          assignee.
                        </span>
                      )}
                      {form.criarIssueGithub && !form.repoFullName && (
                        <span className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold text-red-600 dark:text-red-300">
                          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                          Escolha o repositório da issue acima.
                        </span>
                      )}
                    </span>
                  </label>
                </div>
              )}

              {task?.githubIssueUrl && (
                <div className="sm:col-span-2">
                  <a
                    href={task.githubIssueUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
                  >
                    <CircleDot className="size-3.5" />
                    Issue #{task.githubIssueNumber} vinculada no GitHub
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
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
            disabled={saving}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : task ? "Salvar alterações" : "Criar tarefa"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
