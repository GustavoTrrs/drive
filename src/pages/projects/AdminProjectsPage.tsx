import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Building2,
  CheckCircle2,
  CircleDot,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { parseClientId } from "@/lib/clientData";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { fileUrl } from "@/services/api";
import {
  deleteProject,
  getClient,
  getProjects,
  projectStatuses,
  type ProjectMember,
  type ProjectStatus,
  type ProjectSummary,
} from "@/services/projects.service";

const statusBadge: Record<ProjectStatus, string> = {
  PLANEJAMENTO:
    "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-200",
  EM_ANDAMENTO:
    "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200",
  PAUSADO:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  ENTREGUE:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  CANCELADO:
    "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300",
};

function MemberAvatar({ member }: { member: ProjectMember }) {
  const [failed, setFailed] = useState(false);
  const initials = member.nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (member.fotoPerfil && !failed) {
    return (
      <img
        src={fileUrl(member.fotoPerfil)}
        alt={member.nome}
        title={member.nome}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="size-7 rounded-full border border-white object-cover dark:border-admin-surface"
      />
    );
  }

  return (
    <span
      title={member.nome}
      className="flex size-7 items-center justify-center rounded-full border border-white bg-brand-blue-100 text-[10px] font-bold text-brand-blue dark:border-admin-surface dark:bg-brand-electric/25 dark:text-brand-200"
    >
      {initials || "?"}
    </span>
  );
}

type CounterCardProps = {
  icon: typeof CircleDot;
  label: string;
  value: number;
  tone: string;
};

function CounterCard({ icon: Icon, label, value, tone }: CounterCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-admin",
          tone
        )}
      >
        <Icon className="size-4" />
      </span>
      <span>
        <span className="block text-xl font-bold leading-none text-brand-950 dark:text-white">
          {value}
        </span>
        <span className="mt-1 block text-xs font-medium text-brand-950/60 dark:text-white/60">
          {label}
        </span>
      </span>
    </div>
  );
}

export default function AdminProjectsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasPermission } = useAuth();
  const canManage = hasPermission("PROJECTS_MANAGE");

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);

  const [busca, setBusca] = useState("");
  const debouncedBusca = useDebouncedValue(busca, 300);
  const [status, setStatus] = useState<ProjectStatus | "">("");
  const clienteId = useMemo(
    () => parseClientId(searchParams.get("clienteId")),
    [searchParams]
  );
  const [clienteNome, setClienteNome] = useState<string | null>(null);

  const counters = useMemo(
    () => ({
      emAndamento: projects.filter((project) => project.status === "EM_ANDAMENTO").length,
      entregues: projects.filter((project) => project.status === "ENTREGUE").length,
      total: projects.length,
    }),
    [projects]
  );

  useEffect(() => {
    if (!clienteId) return;
    let active = true;
    getClient(clienteId)
      .then((data) => {
        if (active) setClienteNome(data.nome);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [clienteId]);

  useEffect(() => {
    let active = true;

    getProjects({
      status,
      clienteId,
      busca: debouncedBusca,
    })
      .then((data) => {
        if (!active) return;
        setError(false);
        setProjects(data.items);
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
  }, [status, clienteId, debouncedBusca, reloadToken]);

  const hasFilters = useMemo(
    () => Boolean(busca || status || clienteId),
    [busca, status, clienteId]
  );

  const newProjectHref = clienteId
    ? `/admin/projetos/novo?clienteId=${clienteId}`
    : "/admin/projetos/novo";

  function clearClientFilter() {
    const next = new URLSearchParams(searchParams);
    next.delete("clienteId");
    setSearchParams(next, { replace: true });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteProject(deleteTarget.id);
      toast.success("Projeto excluído.");
      setDeleteTarget(null);
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível excluir o projeto.").message);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Projetos
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            Acompanhe os projetos, clientes e equipes em um só lugar.
          </p>
        </div>
        {canManage && (
          <Link
            to={newProjectHref}
            className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
          >
            <Plus className="size-4" />
            Novo projeto
          </Link>
        )}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <CounterCard
          icon={CircleDot}
          label="Em andamento"
          value={counters.emAndamento}
          tone="bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300"
        />
        <CounterCard
          icon={CheckCircle2}
          label="Entregues"
          value={counters.entregues}
          tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
        />
        <CounterCard
          icon={FolderKanban}
          label="Total"
          value={counters.total}
          tone="bg-brand-violet/10 text-brand-violet dark:bg-brand-magenta/15 dark:text-brand-300"
        />
      </div>

      {clienteId && (
        <div className="mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-admin border border-brand-blue-200 bg-brand-blue-50 px-3 py-1.5 text-xs font-semibold text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-200">
            <Building2 className="size-3.5" />
            Cliente: {clienteNome ?? `#${clienteId}`}
            <button
              type="button"
              onClick={clearClientFilter}
              aria-label="Remover filtro de cliente"
              className="ml-1 rounded-full p-0.5 hover:bg-brand-blue-100 dark:hover:bg-brand-electric/20"
            >
              <X className="size-3.5" />
            </button>
          </span>
        </div>
      )}

      <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por projeto ou cliente"
            className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as ProjectStatus | "")}
          aria-label="Filtrar por status"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none transition-colors focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        >
          <option value="">Todos os status</option>
          {Object.entries(projectStatuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="min-h-[240px] space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
            <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Não foi possível carregar os projetos
            </p>
            <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
              Verifique a conexão e tente novamente.
            </p>
            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              className="mt-4 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
            >
              Tentar novamente
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-10 text-center dark:border-admin-border dark:bg-admin-surface/60">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <FolderKanban className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              {hasFilters ? "Nenhum projeto encontrado" : "Nenhum projeto cadastrado"}
            </p>
            <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
              {hasFilters
                ? "Ajuste os filtros ou limpe a busca."
                : "Cadastre o primeiro projeto para começar a acompanhar entregas."}
            </p>
            {!hasFilters && canManage && (
              <Link
                to={newProjectHref}
                className="mt-5 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                <Plus className="size-4" />
                Novo projeto
              </Link>
            )}
          </div>
        ) : (
          projects.map((project) => (
            <article
              key={project.id}
              className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card transition-colors hover:border-brand-blue-200 dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/admin/projetos/${project.id}`}
                      className="line-clamp-2 font-heading text-base font-semibold text-brand-950 hover:text-brand-blue dark:text-white dark:hover:text-brand-200 sm:line-clamp-1"
                    >
                      {project.nome}
                    </Link>
                    <span
                      className={cn(
                        "shrink-0 rounded-admin border px-2.5 py-0.5 text-xs font-semibold",
                        statusBadge[project.status]
                      )}
                    >
                      {projectStatuses[project.status]}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm text-brand-950/70 dark:text-white/70">
                    {project.clientNome ?? "Sem cliente"}
                  </p>

                  {project.membros.length > 0 && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-brand-950/70 dark:text-white/70">
                      <span className="flex -space-x-1.5">
                        {project.membros.slice(0, 4).map((member) => (
                          <MemberAvatar key={member.memberId} member={member} />
                        ))}
                      </span>
                      {project.membros.length > 4 && (
                        <span>+{project.membros.length - 4}</span>
                      )}
                    </div>
                  )}
                </div>

                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/projetos/${project.id}/editar`)}
                      aria-label={`Editar ${project.nome}`}
                      title="Editar"
                      className="flex size-9 items-center justify-center rounded-admin text-brand-950/70 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      aria-label={`Excluir ${project.nome}`}
                      title="Excluir"
                      className="flex size-9 items-center justify-center rounded-admin text-brand-950/70 hover:bg-red-50 hover:text-red-600 dark:text-white/70 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title="Excluir projeto"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome ?? ""}"? Essa ação não pode ser desfeita.`}
      />
    </div>
  );
}
