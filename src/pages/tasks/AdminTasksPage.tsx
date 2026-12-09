import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeftRight,
  Award,
  Check,
  ClipboardList,
  CircleDot,
  FolderKanban,
  GitBranch,
  GripVertical,
  Pencil,
  Plus,
  RefreshCw,
  Repeat,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { TasksTabs } from "./components/TasksTabs";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { fileUrl } from "@/services/api";
import {
  assignMember,
  categoriesForType,
  createGithubIssue,
  deleteTask,
  getTaskMembers,
  getTasks,
  taskStatuses,
  unassignMember,
  type TaskCategory,
  type TaskMember,
  type TaskType,
  type TeamTask,
} from "@/services/tasks.service";
import { getPublicDirectorates } from "@/services/directorates.service";
import type { Directorate } from "@/services/members.service";
import { cn } from "@/lib/utils";
import { useTaskScoreSummary } from "./hooks/useTaskScoreSummary";
import { MemberGithubBadge } from "./components/MemberGithubBadge";
import { TaskMoveModal } from "./components/TaskMoveModal";

const memberDragType = "application/x-d3tec-member";

function Avatar({ member }: { member: TaskMember }) {
  return member.fotoPerfil ? (
    <img
      src={fileUrl(member.fotoPerfil)}
      alt=""
      className="size-8 shrink-0 rounded-full object-cover"
      draggable={false}
    />
  ) : (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-blue-50 text-xs font-bold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
      {(member.nome || member.email).slice(0, 2).toUpperCase()}
    </span>
  );
}

function statusClasses(status: TeamTask["status"]) {
  if (status === "DONE") {
    return "border-brand-blue/40 bg-brand-blue/10 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200";
  }
  if (status === "IN_PROGRESS") {
    return "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200";
  }
  return "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300";
}

type Props = {
  tipo: TaskType;
};

export default function AdminTasksPage({ tipo }: Props) {
  return <TaskList tipo={tipo} />;
}

function TaskList({ tipo }: Props) {
  const taskScorePoints = useTaskScoreSummary();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canManage = hasPermission("TASKS_MANAGE");
  const isProjeto = tipo === "PROJETOS";
  const categories = categoriesForType(tipo);

  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [members, setMembers] = useState<TaskMember[]>([]);
  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState("");
  const [showOtherMembers, setShowOtherMembers] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [overTask, setOverTask] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamTask | null>(null);
  const [moveTarget, setMoveTarget] = useState<TeamTask | null>(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      getTasks({ tipo }),
      getTaskMembers(),
      getPublicDirectorates(),
    ])
      .then(([taskData, memberData, diretoriaData]) => {
        if (active) {
          setTasks(taskData);
          setMembers(memberData);
          setDirectorates(diretoriaData);
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tipo, reload]);

  async function mutate(action: () => Promise<void>, success: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await action();
      setAnnouncement(success);
      toast.success(success);
    } catch {
      toast.error(
        "Não foi possível salvar. Verifique a conexão e tente novamente."
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function replaceTask(task: TeamTask) {
    if (task.tipo !== tipo) {
      setTasks((current) => current.filter((item) => item.id !== task.id));
      toast.info(
        task.tipo === "PROJETOS"
          ? "Tarefa movida para o quadro de Projetos."
          : "Tarefa movida para o quadro da Empresa."
      );
      return;
    }
    setTasks((current) =>
      current.map((item) => (item.id === task.id ? task : item))
    );
  }

  function openForm(category: TaskCategory, task?: TeamTask) {
    if (task) {
      navigate(`/admin/tasks/${task.id}/edit`);
      return;
    }
    navigate(`/admin/tasks/new?tipo=${tipo}&category=${category}`);
  }

  function assign(task: TeamTask, memberId: number) {
    if (!canManage) return;
    if (!members.some((member) => member.id === memberId)) return;
    if (task.memberIds.includes(memberId)) {
      toast.info("Este membro já está nesta tarefa.");
      return;
    }
    void mutate(async () => {
      replaceTask(await assignMember(task.id, memberId));
    }, "Membro atribuído à tarefa.");
  }

  const selectedMember = members.find(
    (member) => member.id === selectedMemberId
  );
  const visibleMembers = members.filter((member) =>
    `${member.nome} ${member.email} ${member.cargo ?? ""}`
      .toLocaleLowerCase()
      .includes(search.toLocaleLowerCase())
  );
  const projectMembers = visibleMembers.filter((member) => member.emProjetos);
  const otherMembers = visibleMembers.filter((member) => !member.emProjetos);
  const revealOtherMembers = showOtherMembers || Boolean(search.trim());

  function renderMemberButton(member: TaskMember) {
    return (
      <button
        key={member.id}
        type="button"
        draggable={!busy}
        disabled={busy}
        aria-pressed={selectedMemberId === member.id}
        onDragStart={(event) => {
          event.dataTransfer.setData(memberDragType, String(member.id));
          event.dataTransfer.effectAllowed = "copy";
          setDragging(true);
        }}
        onDragEnd={() => {
          setDragging(false);
          setOverTask(null);
        }}
        onClick={() =>
          setSelectedMemberId((current) =>
            current === member.id ? null : member.id
          )
        }
        className={cn(
          "flex w-full cursor-grab items-center gap-2 rounded-admin border p-2 text-left transition-colors active:cursor-grabbing disabled:opacity-50",
          selectedMemberId === member.id
            ? "border-brand-blue/40 bg-brand-blue-50 dark:border-brand-magenta/45 dark:bg-brand-magenta/15"
            : "border-transparent hover:bg-brand-blue-50/60 dark:hover:bg-admin-surface-hover"
        )}
      >
        <GripVertical className="size-4 shrink-0 text-brand-700 dark:text-brand-200" />
        <Avatar member={member} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-medium text-brand-950 dark:text-white">
              {member.nome || member.email}
            </span>
            {member.temGithub && <MemberGithubBadge />}
          </span>
          <span className="block truncate text-xs text-brand-950/80 dark:text-white/90">
            {member.cargo || "Membro da equipe"}
          </span>
        </span>
      </button>
    );
  }

  function column(category: (typeof categories)[number]) {
    const categoryTasks = tasks.filter(
      (task) => task.category === category.value
    );

    return (
      <section key={category.value} aria-label={category.path} className="min-w-0">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-heading text-sm font-semibold text-brand-950 dark:text-white">
            {category.label}
            <span className="ml-2 rounded-admin bg-brand-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              {categoryTasks.length}
            </span>
          </h3>
          {canManage && (
            <button
              type="button"
              disabled={busy}
              onClick={() => openForm(category.value)}
              aria-label={`Nova tarefa em ${category.path}`}
              title={`Nova tarefa em ${category.path}`}
              className="flex size-8 items-center justify-center rounded-admin text-brand-blue transition-colors hover:bg-brand-blue-50 disabled:opacity-50 dark:text-brand-300 dark:hover:bg-brand-electric/20"
            >
              <Plus className="size-4" />
            </button>
          )}
        </div>

        <div className="space-y-3">
          {categoryTasks.length === 0 &&
            (canManage ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => openForm(category.value)}
                className="w-full rounded-admin border border-dashed border-brand-blue-200 p-6 text-sm font-medium text-brand-950/80 transition-colors hover:border-brand-blue/50 hover:bg-brand-blue-50/50 dark:border-brand-electric/30 dark:text-white/90 dark:hover:bg-admin-surface-soft"
              >
                Nenhuma tarefa.
                <span className="mt-1 block text-brand-blue dark:text-brand-300">
                  + Cadastrar tarefa
                </span>
              </button>
            ) : (
              <div className="rounded-admin border border-dashed border-brand-blue-200 p-6 text-sm font-medium text-brand-950/70 dark:border-admin-border dark:text-white/70">
                Nenhuma tarefa.
              </div>
            ))}

          {categoryTasks.map((task) => (
            <article
              key={task.id}
              onDragOver={(event) => {
                if (!busy && event.dataTransfer.types.includes(memberDragType)) {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "copy";
                  setOverTask(task.id);
                }
              }}
              onDragLeave={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null
                  )
                ) {
                  setOverTask(null);
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                setOverTask(null);
                setDragging(false);
                if (!busy) {
                  assign(task, Number(event.dataTransfer.getData(memberDragType)));
                }
              }}
              className={cn(
                "rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card transition-all duration-300 dark:border-admin-border dark:bg-admin-surface",
                overTask === task.id
                  ? "border-brand-blue/50 ring-2 ring-brand-blue/20 dark:border-brand-magenta/50"
                  : dragging
                    ? "border-brand-blue/30 dark:border-brand-magenta/30"
                    : ""
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="min-w-0 flex-1 break-words font-heading text-sm font-semibold text-brand-950 dark:text-white">
                  {task.title}
                </h4>
                <div className="flex shrink-0">
                  {canManage && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => openForm(task.category, task)}
                        aria-label={`Editar ${task.title}`}
                        title="Editar tarefa"
                        className="flex size-8 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue disabled:opacity-50 dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setMoveTarget(task)}
                        aria-label={`Mover ${task.title}`}
                        title={
                          isProjeto ? "Mover para Empresa" : "Mover para Projetos"
                        }
                        className="flex size-8 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue disabled:opacity-50 dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                      >
                        <ArrowLeftRight className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeleteTarget(task)}
                        aria-label={`Excluir ${task.title}`}
                        title="Excluir tarefa"
                        className="flex size-8 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:text-white/90 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    isProjeto
                      ? "bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200"
                      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200"
                  )}
                >
                  {isProjeto ? (
                    <GitBranch className="size-3" />
                  ) : (
                    <FolderKanban className="size-3" />
                  )}
                  {isProjeto
                    ? task.projetoNome || "Projetos"
                    : task.diretoriaNome || "Sem diretoria"}
                </span>
                {task.recorrente && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-200">
                    <Repeat className="size-3" />
                    Fixa
                  </span>
                )}
              </div>

              {task.description && (
                <div
                  className="prose prose-sm mt-2 line-clamp-4 max-w-none break-words text-sm leading-6 text-brand-950/80 dark:prose-invert dark:text-white/90"
                  dangerouslySetInnerHTML={{ __html: task.description }}
                />
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex rounded-admin border px-2 py-1 text-xs font-semibold",
                    statusClasses(task.status)
                  )}
                >
                  {taskStatuses[task.status]}
                </span>

                {task.githubIssueUrl ? (
                  <a
                    href={task.githubIssueUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-300"
                  >
                    <CircleDot className="size-3.5" />
                    Issue #{task.githubIssueNumber}
                  </a>
                ) : (
                  task.githubIssueRequested &&
                  isProjeto &&
                  canManage && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void mutate(async () => {
                          replaceTask(await createGithubIssue(task.id));
                        }, "Issue criada no GitHub.")
                      }
                      title="Tentar criar a issue novamente"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline disabled:opacity-50 dark:text-amber-300"
                    >
                      <RefreshCw className="size-3.5" />
                      Issue pendente · tentar novamente
                    </button>
                  )
                )}
              </div>

              {task.githubIssueWarning && (
                <p className="mt-2 inline-flex items-center gap-1 rounded-admin bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-200">
                  <AlertTriangle className="size-3.5" />
                  {task.githubIssueWarning}
                </p>
              )}

              {task.autoScoreStatus && (
                <p
                  className={cn(
                    "mt-2 inline-flex items-center gap-1 rounded-admin px-2 py-1 text-[11px] font-semibold",
                    task.autoScoreStatus === "PONTUADO" &&
                      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200",
                    task.autoScoreStatus === "PENDENTE" &&
                      "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200",
                    (task.autoScoreStatus === "IGNORADO" ||
                      task.autoScoreStatus === "DESATIVADO") &&
                      "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/70"
                  )}
                >
                  <Award className="size-3.5" />
                  {task.autoScoreStatus === "PONTUADO" &&
                    `+${task.scoringPoints ?? taskScorePoints ?? 0} · pontuou`}
                  {task.autoScoreStatus === "PENDENTE" && "aguardando ciclo"}
                  {task.autoScoreStatus === "IGNORADO" && "sem destinatário"}
                  {task.autoScoreStatus === "DESATIVADO" &&
                    "automação desligada"}
                </p>
              )}

              {task.scoringTypeId &&
                task.status !== "DONE" &&
                task.scoringPoints != null && (
                  <p
                    className="mt-2 inline-flex items-center gap-1 rounded-admin bg-brand-blue-50 px-2 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-electric/10 dark:text-brand-200"
                    title={task.scoringTypeName ?? undefined}
                  >
                    <Award className="size-3.5" />
                    {task.scoringPoints} pts ao concluir
                  </p>
                )}

              <div className="mt-4 space-y-2 border-t border-brand-blue-100 pt-3 dark:border-admin-border">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-200">
                  Responsáveis
                </p>

                {task.memberIds.map((memberId) => {
                  const member = members.find((item) => item.id === memberId);
                  return (
                    <div
                      key={memberId}
                      className="flex items-center gap-2 text-xs text-brand-950 dark:text-white/90"
                    >
                      {member && <Avatar member={member} />}
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {member?.nome || member?.email || "Membro indisponível"}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Remover ${member?.nome ?? "membro"} de ${task.title}`}
                        onClick={() =>
                          void mutate(async () => {
                            replaceTask(await unassignMember(task.id, memberId));
                          }, "Membro removido da tarefa.")
                        }
                        className={cn(
                          "flex size-7 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:text-white/90 dark:hover:bg-red-500/10 dark:hover:text-red-400",
                          !canManage && "hidden"
                        )}
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  );
                })}

                {task.memberIds.length === 0 && (
                  <p className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                    Nenhum responsável.
                  </p>
                )}

                <button
                  type="button"
                  disabled={
                    !canManage ||
                    busy ||
                    !selectedMember ||
                    task.memberIds.includes(selectedMember.id)
                  }
                  onClick={() =>
                    selectedMember && assign(task, selectedMember.id)
                  }
                  className={cn(
                    "w-full rounded-admin border border-dashed border-brand-blue-200 px-2 py-2.5 text-xs font-semibold text-brand-blue transition-colors enabled:hover:bg-brand-blue-50/60 disabled:cursor-default disabled:border-brand-blue-100 disabled:text-brand-950/80 dark:border-brand-electric/35 dark:text-brand-300 dark:enabled:hover:bg-white/[0.05] dark:disabled:border-white/10 dark:disabled:text-white/40",
                    !canManage && "hidden"
                  )}
                >
                  {selectedMember
                    ? task.memberIds.includes(selectedMember.id)
                      ? "Membro já atribuído"
                      : `+ Atribuir ${selectedMember.nome || selectedMember.email}`
                    : "Arraste um membro ou selecione na equipe"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            {isProjeto ? "Tarefas de Projetos" : "Tarefas da Empresa"}
          </h1>
          <p className="mt-2 max-w-xl text-base leading-7 text-brand-950/80 dark:text-white/90">
            {isProjeto
              ? "Entregas da diretoria de Projetos, organizadas por categoria e responsáveis."
              : "Tarefas operacionais das diretorias da empresa, organizadas por categoria e responsáveis."}
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            disabled={loading || loadError || busy}
            onClick={() => openForm(categories[0].value)}
            className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
          >
            <Plus className="size-4" />
            Nova tarefa
          </button>
        )}
      </div>

      <TasksTabs scope={isProjeto ? "projetos" : "empresa"} active="lista" />

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
        {busy ? " Salvando..." : ""}
      </p>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
        >
          Não foi possível carregar o quadro.{" "}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError(false);
              setReload((value) => value + 1);
            }}
            className="font-semibold underline"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="flex flex-col gap-2 rounded-admin border border-brand-blue-100 bg-white px-3 py-3 shadow-card dark:border-admin-border dark:bg-admin-surface sm:flex-row sm:items-center sm:gap-3 sm:px-4">
              <span className="flex size-8 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300 sm:size-9">
                <ClipboardList className="size-4" />
              </span>
              <div>
                <p className="font-heading text-lg font-bold text-brand-950 dark:text-white sm:text-xl">
                  {tasks.length}
                </p>
                <p className="text-[11px] font-medium text-brand-950/80 dark:text-white/90 sm:text-xs">
                  tarefas
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 rounded-admin border border-brand-blue-100 bg-white px-3 py-3 shadow-card dark:border-admin-border dark:bg-admin-surface sm:flex-row sm:items-center sm:gap-3 sm:px-4">
              <span className="flex size-8 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300 sm:size-9">
                <Check className="size-4" />
              </span>
              <div>
                <p className="font-heading text-lg font-bold text-brand-950 dark:text-white sm:text-xl">
                  {tasks.filter((task) => task.status === "DONE").length}
                </p>
                <p className="text-[11px] font-medium text-brand-950/80 dark:text-white/90 sm:text-xs">
                  concluídas
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 rounded-admin border border-brand-blue-100 bg-white px-3 py-3 shadow-card dark:border-admin-border dark:bg-admin-surface sm:flex-row sm:items-center sm:gap-3 sm:px-4">
              <span className="flex size-8 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300 sm:size-9">
                <Users className="size-4" />
              </span>
              <div>
                <p className="font-heading text-lg font-bold text-brand-950 dark:text-white sm:text-xl">
                  {members.length}
                </p>
                <p className="text-[11px] font-medium text-brand-950/80 dark:text-white/90 sm:text-xs">
                  membros
                </p>
              </div>
            </div>
          </div>

          <div
            className={cn(
              "grid items-start gap-6",
              canManage && "xl:grid-cols-[260px_minmax(0,1fr)]"
            )}
          >
            <aside
              className={cn(
                "rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface xl:sticky xl:top-24",
                !canManage && "hidden"
              )}
            >
              <h2 className="font-heading text-base font-semibold text-brand-950 dark:text-white">
                Equipe
              </h2>
              <p className="mb-4 mt-1 text-xs leading-5 text-brand-950/80 dark:text-white/90">
                Arraste para uma tarefa ou selecione um membro e clique em
                “Atribuir” no cartão.
              </p>

              <label className="relative block">
                <span className="sr-only">Buscar membro</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/80 dark:text-white/90" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar membro"
                  className="h-10 rounded-admin border-brand-blue-100 bg-white pl-9 text-sm text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
                />
              </label>

              <div className="mt-3 max-h-[480px] space-y-3 overflow-y-auto pr-1">
                <div>
                  <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-950/50 dark:text-white/50">
                    Projetos
                  </p>
                  <div className="space-y-1.5">
                    {projectMembers.map(renderMemberButton)}
                    {!projectMembers.length && (
                      <p className="px-1 py-1 text-xs text-brand-950/70 dark:text-white/70">
                        Ninguém encontrado.
                      </p>
                    )}
                  </div>
                </div>

                {revealOtherMembers ? (
                  <div>
                    <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-950/50 dark:text-white/50">
                      Outros
                    </p>
                    <div className="space-y-1.5">
                      {otherMembers.map(renderMemberButton)}
                      {!otherMembers.length && (
                        <p className="px-1 py-1 text-xs text-brand-950/70 dark:text-white/70">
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
                      className="w-full rounded-admin border border-dashed border-brand-blue-200 px-2 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50/60 dark:border-admin-border dark:text-brand-300 dark:hover:bg-white/5"
                    >
                      Mostrar outros {otherMembers.length} membro(s)
                    </button>
                  )
                )}

                {!visibleMembers.length && (
                  <p className="py-4 text-sm text-brand-950/80 dark:text-white/90">
                    {members.length
                      ? "Nenhum membro encontrado."
                      : "Cadastre membros para atribuí-los às tarefas."}
                  </p>
                )}
              </div>

              {selectedMember && (
                <button
                  type="button"
                  onClick={() => setSelectedMemberId(null)}
                  className="mt-3 text-xs font-semibold text-brand-blue underline dark:text-brand-300"
                >
                  Limpar seleção
                </button>
              )}

              <Link
                to="/admin/members"
                className="mt-4 block border-t border-brand-blue-100 pt-4 text-sm font-semibold text-brand-blue dark:border-admin-border dark:text-brand-300"
              >
                Gerenciar membros →
              </Link>
            </aside>

            <div className="min-w-0 space-y-6">
              <div
                className={cn(
                  "grid gap-4",
                  categories.length > 1 ? "lg:grid-cols-2" : "grid-cols-1"
                )}
              >
                {categories.map((category) => (
                  <section
                    key={category.value}
                    className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface"
                  >
                    {column(category)}
                  </section>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!busyRef.current) setDeleteTarget(null);
        }}
        onConfirm={() => {
          if (!deleteTarget) return;
          const id = deleteTarget.id;
          void mutate(async () => {
            await deleteTask(id);
            setTasks((current) => current.filter((task) => task.id !== id));
            setDeleteTarget(null);
          }, "Tarefa excluída.");
        }}
        title="Excluir tarefa"
        message={`Excluir “${deleteTarget?.title}”? Os membros cadastrados serão mantidos.`}
      />

      {moveTarget && (
        <TaskMoveModal
          task={moveTarget}
          directorates={directorates}
          onClose={() => setMoveTarget(null)}
          onMoved={replaceTask}
        />
      )}
    </div>
  );
}
