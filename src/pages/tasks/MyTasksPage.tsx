import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Flag,
  Loader2,
  Search,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/shared/Modal";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { stripHtml } from "@/lib/html";
import {
  cancelTaskCompletion,
  getMyTasks,
  requestTaskCompletion,
  taskCategories,
  taskPriorities,
  type TaskPriority,
  type TeamTask,
} from "@/services/tasks.service";

const statusSections: Array<{ status: "TODO" | "IN_PROGRESS" | "DONE"; titulo: string }> = [
  { status: "TODO", titulo: "A fazer" },
  { status: "IN_PROGRESS", titulo: "Em andamento" },
  { status: "DONE", titulo: "Concluídas" },
];

const priorityStyle: Record<TaskPriority, string> = {
  BAIXA: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-200",
  MEDIA: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
  ALTA: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

type Filtro = "ABERTAS" | "CONCLUIDAS" | "TODAS";

function fmtPrazo(value: string | null) {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
}

function fmtDataHora(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function prazoAtrasado(task: TeamTask) {
  if (!task.prazo || task.status === "DONE") return false;
  return new Date(`${task.prazo}T23:59:59`) < new Date();
}

export default function MyTasksPage() {
  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("ABERTAS");
  const [reload, setReload] = useState(0);

  const [solicitando, setSolicitando] = useState<TeamTask | null>(null);
  const [nota, setNota] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getMyTasks()
      .then((data) => {
        if (!active) return;
        setTasks(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(toAppErrorDetails(err, "Não foi possível carregar suas tarefas.").message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filtro === "ABERTAS" && task.status === "DONE") return false;
      if (filtro === "CONCLUIDAS" && task.status !== "DONE") return false;
      if (termo) {
        const alvo = `${task.title} ${task.projetoNome ?? ""} ${task.diretoriaNome ?? ""} ${stripHtml(task.description)}`.toLowerCase();
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });
  }, [tasks, busca, filtro]);

  const porStatus = useMemo(() => {
    const mapa = new Map<string, TeamTask[]>();
    for (const task of visiveis) {
      const lista = mapa.get(task.status) ?? [];
      lista.push(task);
      mapa.set(task.status, lista);
    }
    return mapa;
  }, [visiveis]);

  async function enviarSolicitacao() {
    if (!solicitando) return;
    setEnviando(true);
    try {
      await requestTaskCompletion(solicitando.id, nota.trim() || null);
      toast.success("Conclusão solicitada. A diretoria vai revisar.");
      setSolicitando(null);
      setNota("");
      setReload((valor) => valor + 1);
    } catch (err: unknown) {
      toast.error(toAppErrorDetails(err, "Não foi possível solicitar a conclusão.").message);
    } finally {
      setEnviando(false);
    }
  }

  async function cancelarSolicitacao(task: TeamTask) {
    setCancelandoId(task.id);
    try {
      await cancelTaskCompletion(task.id);
      toast.success("Solicitação cancelada.");
      setReload((valor) => valor + 1);
    } catch (err: unknown) {
      toast.error(toAppErrorDetails(err, "Não foi possível cancelar.").message);
    } finally {
      setCancelandoId(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          Minhas tarefas
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
          Tarefas atribuídas a você. Ao terminar, solicite a conclusão para a diretoria
          revisar.
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar tarefa"
            className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:placeholder:text-white/50"
          />
        </div>
        <div className="inline-flex w-fit rounded-admin border border-brand-blue-100 bg-white p-1 dark:border-admin-border dark:bg-admin-surface">
          {(
            [
              ["ABERTAS", "Abertas"],
              ["CONCLUIDAS", "Concluídas"],
              ["TODAS", "Todas"],
            ] as Array<[Filtro, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFiltro(value)}
              className={cn(
                "rounded-admin px-3 py-1.5 text-xs font-semibold transition-colors",
                filtro === value
                  ? "bg-brand-blue text-white dark:bg-brand-violet"
                  : "text-brand-950/70 hover:text-brand-950 dark:text-white/70 dark:hover:text-white"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-brand-950/60 dark:text-white/60 sm:ml-auto">
          {visiveis.length} tarefa(s)
        </span>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setReload((valor) => valor + 1)}
            className="mt-3 rounded-admin bg-red-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Tentar novamente
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-admin border border-dashed border-brand-blue-200 p-10 text-center dark:border-admin-border">
          <ClipboardCheck className="mx-auto size-8 text-brand-blue/70 dark:text-brand-300" />
          <p className="mt-3 text-sm font-semibold text-brand-950 dark:text-white">
            Nenhuma tarefa atribuída a você
          </p>
          <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
            Quando alguém da diretoria colocar você em uma tarefa, ela aparece aqui.
          </p>
        </div>
      ) : visiveis.length === 0 ? (
        <div className="rounded-admin border border-dashed border-brand-blue-200 p-8 text-center text-sm text-brand-950/70 dark:border-admin-border dark:text-white/70">
          Nenhuma tarefa para este filtro.
        </div>
      ) : (
        <div className="space-y-8">
          {statusSections.map((section) => {
            const lista = porStatus.get(section.status) ?? [];
            if (lista.length === 0) return null;
            return (
              <section key={section.status}>
                <div className="mb-3 flex items-center gap-2">
                  <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                    {section.titulo}
                  </h2>
                  <span className="rounded-full bg-brand-blue-50 px-2 py-0.5 text-[11px] font-bold text-brand-blue dark:bg-white/10 dark:text-brand-200">
                    {lista.length}
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {lista.map((task) => {
                    const atrasada = prazoAtrasado(task);
                    const pendente = task.completionStatus === "PENDENTE";
                    const recusada = task.completionStatus === "RECUSADA";
                    return (
                      <article
                        key={task.id}
                        className="flex flex-col rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-brand-950 dark:text-white">
                            {task.title}
                          </h3>
                          <span
                            className={cn(
                              "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase",
                              priorityStyle[task.prioridade ?? "MEDIA"]
                            )}
                          >
                            {taskPriorities[task.prioridade ?? "MEDIA"]}
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-brand-blue-50 px-2 py-0.5 text-[10px] font-semibold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
                            {task.tipo === "PROJETOS"
                              ? task.projetoNome || "Projetos"
                              : task.diretoriaNome || "Empresa"}
                          </span>
                          {task.recorrente && (
                            <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-200">
                              Fixa
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-brand-950/55 dark:text-white/55">
                          {taskCategories.find((item) => item.value === task.category)?.label ??
                            task.category}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-brand-950/60 dark:text-white/60">
                          {task.prazo && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1",
                                atrasada && "font-semibold text-red-600 dark:text-red-300"
                              )}
                            >
                              <CalendarClock className="size-3" />
                              {fmtPrazo(task.prazo)}
                              {atrasada ? " · atrasada" : ""}
                            </span>
                          )}
                          {task.prioridade && task.prioridade !== "MEDIA" && (
                            <span className="inline-flex items-center gap-1">
                              <Flag className="size-3" />
                              {taskPriorities[task.prioridade]}
                            </span>
                          )}
                        </div>

                        {pendente && (
                          <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                            <ClipboardCheck className="size-3" />
                            Conclusão solicitada em {fmtDataHora(task.completionRequestedAt)}
                          </p>
                        )}

                        {recusada && (
                          <div className="mt-3 rounded-admin border border-red-200 bg-red-50/70 px-2.5 py-2 text-[11px] text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
                            <p className="font-semibold">Solicitação recusada</p>
                            {task.completionReviewNote && <p>{task.completionReviewNote}</p>}
                          </div>
                        )}

                        {task.status === "DONE" ? (
                          <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
                            <CheckCircle2 className="size-3" />
                            Concluída
                          </p>
                        ) : (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {pendente ? (
                              <button
                                type="button"
                                onClick={() => void cancelarSolicitacao(task)}
                                disabled={cancelandoId === task.id}
                                className="inline-flex items-center gap-1.5 rounded-admin border border-brand-blue-100 px-3 py-1.5 text-xs font-semibold text-brand-950 hover:bg-brand-blue-50 disabled:opacity-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
                              >
                                {cancelandoId === task.id ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <X className="size-3.5" />
                                )}
                                Cancelar solicitação
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSolicitando(task);
                                  setNota("");
                                }}
                                className="inline-flex items-center gap-1.5 rounded-admin bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
                              >
                                <Send className="size-3.5" />
                                {recusada ? "Solicitar novamente" : "Solicitar conclusão"}
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {solicitando && (
        <Modal
          isOpen
          onClose={() => setSolicitando(null)}
          title="Solicitar conclusão"
          width="lg"
        >
          <div className="space-y-4">
            <p className="text-sm text-brand-950/70 dark:text-white/70">
              <strong>{solicitando.title}</strong>
              <br />
              A diretoria vai revisar antes de marcar como concluída.
            </p>
            <div>
              <label
                htmlFor="completion-note"
                className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
              >
                O que foi entregue? (opcional)
              </label>
              <Textarea
                id="completion-note"
                value={nota}
                maxLength={1000}
                onChange={(event) => setNota(event.target.value)}
                placeholder="Ex.: PR #12 aberta, testes rodando, link do deploy…"
                className="mt-1 min-h-24"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSolicitando(null)}
                className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void enviarSolicitacao()}
                disabled={enviando}
                className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                {enviando ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                Solicitar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
