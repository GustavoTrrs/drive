import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Award,
  CalendarClock,
  CircleDot,
  ClipboardCheck,
  Flag,
  FolderKanban,
  GitBranch,
  GitPullRequest,
  Plus,
  RefreshCw,
  Repeat,
  Search,
  Settings2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/shared/Modal";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { stripHtml } from "@/lib/html";
import { useTaskScoreSummary } from "./hooks/useTaskScoreSummary";
import {
  approveTaskCompletion,
  createGithubIssue,
  getPendingCompletionRequests,
  getTaskBoard,
  getTaskColumns,
  getTaskMembers,
  moveTask,
  rejectTaskCompletion,
  taskCategories,
  taskPriorities,
  taskPriorities as priorities,
  type TaskBoardColumn,
  type TaskColumn,
  type TaskCompletionRequest,
  type TaskMember,
  type TaskPriority,
  type TaskType,
  type TeamTask,
} from "@/services/tasks.service";
import { getProjects, type ProjectSummary } from "@/services/projects.service";
import { getPublicDirectorates } from "@/services/directorates.service";
import type { Directorate } from "@/services/members.service";
import { TasksTabs } from "./components/TasksTabs";
import { TaskFormModal } from "./components/TaskFormModal";
import { TaskColumnsModal } from "./components/TaskColumnsModal";
import { TaskMoveModal } from "./components/TaskMoveModal";

const priorityStyle: Record<TaskPriority, string> = {
  BAIXA: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-200",
  MEDIA: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
  ALTA: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

function fmtDate(value: string | null) {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
}

function fmtDataHora(value: string) {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isLate(task: TeamTask) {
  if (!task.prazo || task.status === "DONE") return false;
  return new Date(`${task.prazo}T23:59:59`) < new Date();
}

type FormTarget = { open: boolean; task: TeamTask | null; columnId: number | null };

type Props = {
  tipo: TaskType;
};

export default function AdminTaskBoardPage({ tipo }: Props) {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("TASKS_MANAGE");
  const isProjeto = tipo === "PROJETOS";

  const [columns, setColumns] = useState<TaskBoardColumn[]>([]);
  const [allColumns, setAllColumns] = useState<TaskColumn[]>([]);
  const [members, setMembers] = useState<TaskMember[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<number | null>(null);

  const [projetoId, setProjetoId] = useState<number | "">("");
  const [diretoriaId, setDiretoriaId] = useState<number | "">("");
  const [membroId, setMembroId] = useState<number | "">("");
  const [prioridade, setPrioridade] = useState<TaskPriority | "">("");
  const [busca, setBusca] = useState("");

  const [form, setForm] = useState<FormTarget>({
    open: false,
    task: null,
    columnId: null,
  });
  const [moveTarget, setMoveTarget] = useState<TeamTask | null>(null);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [completionRequests, setCompletionRequests] = useState<
    TaskCompletionRequest[]
  >([]);
  const [completionOpen, setCompletionOpen] = useState(false);
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const taskScorePoints = useTaskScoreSummary();

  useEffect(() => {
    getTaskMembers().then(setMembers).catch(() => undefined);
    getTaskColumns().then(setAllColumns).catch(() => undefined);
    getPublicDirectorates()
      .then((data) => setDirectorates(data))
      .catch(() => undefined);
    if (isProjeto) {
      getProjects()
        .then((data) => setProjects(data.items))
        .catch(() => undefined);
    }
  }, [isProjeto]);

  useEffect(() => {
    let active = true;

    getTaskBoard({
      tipo,
      projetoId: isProjeto ? projetoId || null : null,
      diretoriaId: !isProjeto ? diretoriaId || null : null,
    })
      .then((data) => {
        if (!active) return;
        setColumns(data.columns);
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
  }, [tipo, isProjeto, projetoId, diretoriaId, reloadToken]);

  useEffect(() => {
    if (!canManage) return;
    let active = true;
    getPendingCompletionRequests()
      .then((data) => {
        if (active) {
          setCompletionRequests(data.filter((item) => item.tipo === tipo));
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [canManage, tipo, reloadToken]);

  const memberById = useMemo(() => {
    const map = new Map<number, TaskMember>();
    for (const member of members) map.set(member.id, member);
    return map;
  }, [members]);

  const visibleTasks = useMemo(() => {
    const term = busca.trim().toLowerCase();
    return (column: TaskBoardColumn) =>
      column.tasks.filter((task) => {
        if (membroId && !task.memberIds.includes(Number(membroId))) return false;
        if (prioridade && task.prioridade !== prioridade) return false;
        if (term) {
          const haystack =
            `${task.title} ${stripHtml(task.description)} ${task.projetoNome ?? ""} ${task.diretoriaNome ?? ""} ${task.repoFullName ?? ""}`.toLowerCase();
          if (!haystack.includes(term)) return false;
        }
        return true;
      });
  }, [busca, membroId, prioridade]);

  async function handleDrop(column: TaskBoardColumn) {
    if (!draggingId) {
      setDragOverColumn(null);
      return;
    }
    const taskId = draggingId;
    setDraggingId(null);
    setDragOverColumn(null);

    const task = columns
      .flatMap((item) => item.tasks)
      .find((item) => item.id === taskId);
    if (task?.colunaId === column.id) return;

    try {
      await moveTask(taskId, column.id);
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível mover a tarefa.").message
      );
    }
  }

  function openNew(columnId?: number) {
    setForm({ open: true, task: null, columnId: columnId ?? null });
  }

  function aoSalvarTarefa(saved: TeamTask) {
    setReloadToken((token) => token + 1);
    if (saved.tipo !== tipo) {
      toast.info(
        saved.tipo === "PROJETOS"
          ? "Tarefa salva no quadro de Projetos."
          : "Tarefa salva no quadro da Empresa."
      );
    }
  }

  async function tentarCriarIssue(task: TeamTask) {
    try {
      await createGithubIssue(task.id);
      toast.success("Issue criada no GitHub.");
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível criar a issue.").message
      );
    }
  }

  async function revisarSolicitacao(
    request: TaskCompletionRequest,
    aprovar: boolean
  ) {
    setReviewingId(request.id);
    try {
      if (aprovar) {
        await approveTaskCompletion(request.taskId);
      } else {
        await rejectTaskCompletion(request.taskId);
      }
      toast.success(aprovar ? "Tarefa concluída." : "Solicitação recusada.");
      if (completionRequests.length <= 1) {
        setCompletionOpen(false);
      }
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível revisar a solicitação.")
          .message
      );
    } finally {
      setReviewingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            {isProjeto ? "Tarefas de Projetos" : "Tarefas da Empresa"}
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            {isProjeto
              ? "Tarefas da diretoria de Projetos, com projeto, repositório e issue do GitHub."
              : "Tarefas operacionais das diretorias, incluindo as tarefas fixas que se repetem."}
          </p>
        </div>
        {canManage && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setColumnsOpen(true)}
              className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-100 px-4 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Settings2 className="size-4" />
              Colunas
            </button>
            <button
              type="button"
              onClick={() => openNew()}
              className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
            >
              <Plus className="size-4" />
              Nova tarefa
            </button>
          </div>
        )}
      </div>

      <TasksTabs scope={isProjeto ? "projetos" : "empresa"} active="quadro" />

      {canManage && completionRequests.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 rounded-admin border border-amber-200 bg-amber-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-amber-500/30 dark:bg-amber-500/10">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-100">
            <ClipboardCheck className="size-4" />
            {completionRequests.length} solicitação(ões) de conclusão aguardando
            revisão
          </p>
          <button
            type="button"
            onClick={() => setCompletionOpen(true)}
            className="inline-flex w-fit items-center gap-1.5 rounded-admin bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400"
          >
            Revisar
          </button>
        </div>
      )}

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar tarefa"
            className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
        </div>

        {isProjeto ? (
          <select
            value={projetoId}
            onChange={(event) =>
              setProjetoId(event.target.value ? Number(event.target.value) : "")
            }
            aria-label="Filtrar por projeto"
            className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
          >
            <option value="">Todos os projetos</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.nome}
              </option>
            ))}
          </select>
        ) : (
          <select
            value={diretoriaId}
            onChange={(event) =>
              setDiretoriaId(
                event.target.value ? Number(event.target.value) : ""
              )
            }
            aria-label="Filtrar por diretoria"
            className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
          >
            <option value="">Todas as diretorias</option>
            {directorates.map((diretoria) => (
              <option key={diretoria.id} value={diretoria.id}>
                {diretoria.nome}
              </option>
            ))}
          </select>
        )}

        <select
          value={membroId}
          onChange={(event) =>
            setMembroId(event.target.value ? Number(event.target.value) : "")
          }
          aria-label="Filtrar por membro"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        >
          <option value="">Todos os membros</option>
          <optgroup label="Projetos">
            {members
              .filter((member) => member.emProjetos)
              .map((member) => (
                <option key={member.id} value={member.id}>
                  {member.nome}
                  {member.temGithub ? " · GitHub" : ""}
                </option>
              ))}
          </optgroup>
          {members.some((member) => !member.emProjetos) && (
            <optgroup label="Outros">
              {members
                .filter((member) => !member.emProjetos)
                .map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.nome}
                    {member.temGithub ? " · GitHub" : ""}
                  </option>
                ))}
            </optgroup>
          )}
        </select>

        <select
          value={prioridade}
          onChange={(event) =>
            setPrioridade(event.target.value as TaskPriority | "")
          }
          aria-label="Filtrar por prioridade"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        >
          <option value="">Todas as prioridades</option>
          {Object.entries(taskPriorities).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid gap-3 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
          <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Não foi possível carregar o quadro
          </p>
          <button
            type="button"
            onClick={() => setReloadToken((token) => token + 1)}
            className="mt-4 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {columns.map((column) => {
            const tasks = visibleTasks(column);
            const overLimit = column.wipLimit
              ? tasks.length > column.wipLimit
              : false;
            return (
              <section
                key={column.id}
                onDragOver={(event) => {
                  if (!canManage || !draggingId) return;
                  event.preventDefault();
                  setDragOverColumn(column.id);
                }}
                onDragLeave={() =>
                  setDragOverColumn((current) =>
                    current === column.id ? null : current
                  )
                }
                onDrop={(event) => {
                  event.preventDefault();
                  void handleDrop(column);
                }}
                aria-label={`Coluna ${column.nome}`}
                className={cn(
                  "flex w-[290px] shrink-0 flex-col rounded-admin border bg-brand-blue-50/40 p-2.5 transition-colors dark:bg-admin-surface-soft/40",
                  dragOverColumn === column.id
                    ? "border-brand-blue bg-brand-blue-50 dark:border-brand-magenta/60"
                    : "border-brand-blue-100 dark:border-admin-border"
                )}
              >
                <header className="flex items-center justify-between gap-2 px-1 pb-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: column.cor }}
                      aria-hidden="true"
                    />
                    <h2 className="truncate text-sm font-semibold text-brand-950 dark:text-white">
                      {column.nome}
                    </h2>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                      overLimit
                        ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                        : "bg-white text-brand-950/60 dark:bg-admin-surface dark:text-white/60"
                    )}
                    title={
                      column.wipLimit
                        ? `Limite de ${column.wipLimit}`
                        : undefined
                    }
                  >
                    {tasks.length}
                    {column.wipLimit ? `/${column.wipLimit}` : ""}
                  </span>
                </header>

                <div className="flex min-h-[80px] flex-1 flex-col gap-2">
                  {tasks.length === 0 ? (
                    <p className="rounded-admin border border-dashed border-brand-blue-200 px-3 py-6 text-center text-xs text-brand-950/50 dark:border-admin-border dark:text-white/50">
                      Sem tarefas
                    </p>
                  ) : (
                    tasks.map((task) => {
                      const late = isLate(task);
                      return (
                        <article
                          key={task.id}
                          draggable={canManage}
                          onDragStart={(event) => {
                            if (!canManage) return;
                            setDraggingId(task.id);
                            event.dataTransfer.effectAllowed = "move";
                            event.dataTransfer.setData(
                              "text/plain",
                              String(task.id)
                            );
                          }}
                          onDragEnd={() => setDraggingId(null)}
                          onClick={() =>
                            canManage &&
                            setForm({ open: true, task, columnId: null })
                          }
                          className={cn(
                            "rounded-admin border border-brand-blue-100 bg-white p-3 shadow-card transition-colors dark:border-admin-border dark:bg-admin-surface",
                            canManage &&
                              "cursor-grab active:cursor-grabbing hover:border-brand-blue-200 dark:hover:border-brand-magenta/40",
                            draggingId === task.id && "opacity-50"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="line-clamp-2 text-sm font-medium text-brand-950 dark:text-white">
                              {task.title}
                            </h3>
                            <span
                              className={cn(
                                "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase",
                                priorityStyle[task.prioridade ?? "MEDIA"]
                              )}
                            >
                              {priorities[task.prioridade ?? "MEDIA"]}
                            </span>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                                isProjeto
                                  ? "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
                                  : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200"
                              )}
                            >
                              {isProjeto ? (
                                <GitBranch className="size-2.5" />
                              ) : (
                                <FolderKanban className="size-2.5" />
                              )}
                              {isProjeto
                                ? task.projetoNome || "Projetos"
                                : task.diretoriaNome || "Sem diretoria"}
                            </span>
                            {task.recorrente && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-200">
                                <Repeat className="size-2.5" />
                                Fixa
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-[11px] text-brand-950/55 dark:text-white/55">
                            {taskCategories.find(
                              (category) => category.value === task.category
                            )?.label ?? task.category}
                          </p>

                          {isProjeto && task.repoFullName && (
                            <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-brand-950/60 dark:text-white/60">
                              <GitBranch className="size-3 shrink-0" />
                              <span className="truncate">
                                {task.repoFullName}
                              </span>
                            </p>
                          )}

                          {task.githubIssueUrl && (
                            <a
                              href={task.githubIssueUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(event) => event.stopPropagation()}
                              className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue hover:underline dark:text-brand-300"
                            >
                              <CircleDot className="size-3" />
                              Issue #{task.githubIssueNumber}
                              {task.githubIssueState === "closed"
                                ? " · fechada"
                                : " · aberta"}
                            </a>
                          )}

                          {task.pullRequests?.map((pr) => (
                            <a
                              key={pr.id}
                              href={pr.url ?? undefined}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(event) => event.stopPropagation()}
                              className="mt-1 mr-2 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 hover:underline dark:text-violet-300"
                            >
                              <GitPullRequest className="size-3" />
                              PR #{pr.numero}
                              {pr.merged
                                ? " · merged"
                                : pr.estado === "open"
                                  ? " · aberta"
                                  : " · fechada"}
                            </a>
                          ))}

                          {!task.githubIssueUrl &&
                            task.githubIssueRequested &&
                            isProjeto &&
                            canManage && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  void tentarCriarIssue(task);
                                }}
                                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:underline dark:text-amber-300"
                              >
                                <RefreshCw className="size-3" />
                                Issue pendente · tentar novamente
                              </button>
                            )}

                          {task.completionStatus === "PENDENTE" && (
                            <p className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                              <ClipboardCheck className="size-3" />
                              Conclusão solicitada
                            </p>
                          )}

                          {task.githubIssueWarning && (
                            <p className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-500/20 dark:text-red-200">
                              <AlertTriangle className="size-3" />
                              {task.githubIssueWarning}
                            </p>
                          )}

                          {task.autoScoreStatus && (
                            <p
                              className={cn(
                                "mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                task.autoScoreStatus === "PONTUADO" &&
                                  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200",
                                task.autoScoreStatus === "PENDENTE" &&
                                  "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
                                (task.autoScoreStatus === "IGNORADO" ||
                                  task.autoScoreStatus === "DESATIVADO") &&
                                  "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/70"
                              )}
                            >
                              <Award className="size-3" />
                              {task.autoScoreStatus === "PONTUADO" &&
                                `+${task.scoringPoints ?? taskScorePoints ?? 0} · pontuou`}
                              {task.autoScoreStatus === "PENDENTE" &&
                                "aguardando ciclo"}
                              {task.autoScoreStatus === "IGNORADO" &&
                                "sem destinatário"}
                              {task.autoScoreStatus === "DESATIVADO" &&
                                "automação desligada"}
                            </p>
                          )}

                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-brand-950/60 dark:text-white/60">
                            {task.scoringTypeId &&
                              task.status !== "DONE" &&
                              task.scoringPoints != null && (
                                <span
                                  className="inline-flex items-center gap-1 font-semibold text-brand-700 dark:text-brand-200"
                                  title={task.scoringTypeName ?? undefined}
                                >
                                  <Award className="size-3" />
                                  {task.scoringPoints} pts
                                </span>
                              )}
                            {task.prazo && (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1",
                                  late &&
                                    "font-semibold text-red-600 dark:text-red-300"
                                )}
                              >
                                <CalendarClock className="size-3" />
                                {fmtDate(task.prazo)}
                              </span>
                            )}
                            {task.prioridade && task.prioridade !== "MEDIA" && (
                              <span className="inline-flex items-center gap-1">
                                <Flag className="size-3" />
                                {priorities[task.prioridade]}
                              </span>
                            )}
                            {task.memberIds.length > 0 && (
                              <span className="ml-auto flex -space-x-1.5">
                                {task.memberIds.slice(0, 3).map((id) => {
                                  const member = memberById.get(id);
                                  const initials = (member?.nome ?? "?")
                                    .split(" ")
                                    .filter(Boolean)
                                    .slice(0, 2)
                                    .map((part) => part[0]?.toUpperCase())
                                    .join("");
                                  return (
                                    <span
                                      key={id}
                                      title={member?.nome}
                                      className="flex size-6 items-center justify-center rounded-full border border-white bg-brand-blue-100 text-[9px] font-bold text-brand-blue dark:border-admin-surface dark:bg-brand-electric/25 dark:text-brand-200"
                                    >
                                      {initials || "?"}
                                    </span>
                                  );
                                })}
                              </span>
                            )}
                            {canManage && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setMoveTarget(task);
                                }}
                                title={
                                  isProjeto
                                    ? "Mover para Empresa"
                                    : "Mover para Projetos"
                                }
                                aria-label={
                                  isProjeto
                                    ? "Mover para Empresa"
                                    : "Mover para Projetos"
                                }
                                className="ml-auto inline-flex items-center gap-1 rounded px-1 py-0.5 text-[10px] font-semibold text-brand-blue hover:bg-brand-blue-50 dark:text-brand-300 dark:hover:bg-white/10"
                              >
                                <ArrowLeftRight className="size-3" />
                                Mover
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => openNew(column.id)}
                    className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-admin border border-dashed border-brand-blue-200 px-2 py-2 text-xs font-semibold text-brand-950/70 transition-colors hover:border-brand-blue hover:text-brand-blue dark:border-admin-border dark:text-white/70 dark:hover:border-brand-magenta/60 dark:hover:text-brand-200"
                  >
                    <Plus className="size-3.5" />
                    Nova tarefa
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {columns.length === 0 && !loading && !error && (
        <p className="mt-4 flex items-center gap-2 text-sm text-brand-950/60 dark:text-white/60">
          <UserRound className="size-4" />
          Nenhuma coluna configurada. Use “Colunas” para criar a primeira.
        </p>
      )}

      {form.open && (
        <TaskFormModal
          key={form.task?.id ?? `new-${form.columnId ?? "any"}`}
          isOpen
          tipo={form.task?.tipo ?? tipo}
          task={form.task}
          defaultColumnId={form.columnId}
          columns={allColumns}
          members={members}
          projects={projects}
          directorates={directorates}
          onClose={() =>
            setForm({ open: false, task: null, columnId: null })
          }
          onSaved={aoSalvarTarefa}
        />
      )}

      {moveTarget && (
        <TaskMoveModal
          task={moveTarget}
          directorates={directorates}
          onClose={() => setMoveTarget(null)}
          onMoved={() => setReloadToken((token) => token + 1)}
        />
      )}

      <TaskColumnsModal
        isOpen={columnsOpen}
        onClose={() => setColumnsOpen(false)}
        onSaved={() => {
          getTaskColumns().then(setAllColumns).catch(() => undefined);
          setReloadToken((token) => token + 1);
        }}
      />

      {completionOpen && (
        <Modal
          isOpen
          onClose={() => setCompletionOpen(false)}
          title="Solicitações de conclusão"
          width="lg"
        >
          <div className="space-y-3">
            {completionRequests.length === 0 ? (
              <p className="text-sm text-brand-950/70 dark:text-white/70">
                Nenhuma solicitação pendente.
              </p>
            ) : (
              completionRequests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border"
                >
                  <p className="text-sm font-semibold text-brand-950 dark:text-white">
                    {request.taskTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] text-brand-950/60 dark:text-white/60">
                    {request.memberName} · {fmtDataHora(request.createdAt)}
                  </p>
                  {request.origem === "GITHUB" && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-blue-50 px-2 py-0.5 text-[10px] font-semibold text-brand-blue dark:bg-white/10 dark:text-brand-300">
                      <CircleDot className="size-3" />
                      Solicitada ao fechar a issue no GitHub
                    </p>
                  )}
                  {request.note && (
                    <p className="mt-2 rounded-admin bg-brand-blue-50/70 px-2.5 py-1.5 text-xs text-brand-950/80 dark:bg-white/5 dark:text-white/80">
                      {request.note}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => void revisarSolicitacao(request, false)}
                      disabled={reviewingId === request.id}
                      className="rounded-admin border border-brand-blue-100 px-3 py-1.5 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 disabled:opacity-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                    >
                      Recusar
                    </button>
                    <button
                      type="button"
                      onClick={() => void revisarSolicitacao(request, true)}
                      disabled={reviewingId === request.id}
                      className="rounded-admin bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
                    >
                      {reviewingId === request.id
                        ? "Revisando…"
                        : "Aprovar e concluir"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
