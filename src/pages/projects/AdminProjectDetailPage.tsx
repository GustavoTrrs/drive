import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  FolderKanban,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { fileUrl } from "@/services/api";
import {
  contractStatuses,
  contractTypes,
  formatCurrency,
  getProjectContracts,
  type Contract,
} from "@/services/contracts.service";
import {
  deleteProject,
  getProject,
  projectStatuses,
  type Project,
  type ProjectMember,
  type ProjectStatus,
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

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-brand-950/50 dark:text-white/50">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-brand-950 dark:text-white">{value || "—"}</dd>
    </div>
  );
}

function MemberCard({ member }: { member: ProjectMember }) {
  const [failed, setFailed] = useState(false);
  const initials = member.nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex items-center gap-2.5 rounded-admin border border-brand-blue-100 px-3 py-2 dark:border-admin-border">
      {member.fotoPerfil && !failed ? (
        <img
          src={fileUrl(member.fotoPerfil)}
          alt={member.nome}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="size-8 rounded-full object-cover"
        />
      ) : (
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-blue-100 text-[11px] font-bold text-brand-blue dark:bg-brand-electric/25 dark:text-brand-200">
          {initials || "?"}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-brand-950 dark:text-white">
          {member.nome}
        </span>
        <span className="block truncate text-[11px] text-brand-950/60 dark:text-white/60">
          {member.email}
        </span>
      </span>
    </div>
  );
}

export default function AdminProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canManage = hasPermission("PROJECTS_MANAGE");
  const canViewContracts = hasPermission("CONTRACTS_VIEW");
  const canManageContracts = hasPermission("CONTRACTS_MANAGE");

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [contracts, setContracts] = useState<Contract[]>([]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    getProject(Number(id))
      .then((data) => {
        if (active) setProject(data);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id || !canViewContracts) return;
    let active = true;

    getProjectContracts(Number(id))
      .then((data) => {
        if (active) setContracts(data);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [id, canViewContracts]);

  async function confirmDelete() {
    if (!project) return;
    try {
      await deleteProject(project.id);
      toast.success("Projeto excluído.");
      navigate("/admin/projetos");
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível excluir o projeto.").message);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="h-8 w-40 animate-pulse rounded-admin bg-brand-blue-100/60 dark:bg-admin-surface-hover" />
        <div className="mt-6 h-56 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface" />
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <FolderKanban className="mx-auto size-10 text-brand-blue dark:text-brand-300" />
        <h1 className="mt-3 font-heading text-2xl font-bold text-brand-950 dark:text-white">
          Projeto não encontrado
        </h1>
        <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
          Ele pode ter sido excluído ou o link está errado.
        </p>
        <Link
          to="/admin/projetos"
          className="mt-5 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
        >
          <ArrowLeft className="size-4" />
          Voltar para projetos
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to="/admin/projetos"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      >
        <ArrowLeft className="size-4" />
        Voltar para projetos
      </Link>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
              {project.nome}
            </h1>
            <span
              className={cn(
                "rounded-admin border px-2.5 py-0.5 text-xs font-semibold",
                statusBadge[project.status]
              )}
            >
              {projectStatuses[project.status]}
            </span>
          </div>
          <p className="mt-2 text-base text-brand-950/70 dark:text-white/70">
            {project.client?.nome ?? "Sem cliente"}
            {` · ${project.contratosAtivos} contrato(s) ativo(s)`}
          </p>
        </div>

        {canManage && (
          <div className="flex shrink-0 gap-2">
            <Link
              to={`/admin/projetos/${project.id}/editar`}
              className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-100 px-4 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Pencil className="size-4" />
              Editar
            </Link>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center gap-2 rounded-admin border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 dark:border-red-500/40 dark:text-red-300 dark:hover:bg-red-500/10"
            >
              <Trash2 className="size-4" />
              Excluir
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface lg:col-span-2">
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Visão geral
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-brand-950/80 dark:text-white/80">
            {project.descricao?.trim() || "Sem descrição cadastrada."}
          </p>
        </section>

        <div className="space-y-4">
          <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
              <Building2 className="size-4 text-brand-blue dark:text-brand-300" />
              Cliente
            </h2>
            <dl className="mt-3 space-y-3">
              <InfoRow label="Nome" value={project.client?.nome ?? null} />
              <InfoRow label="Documento" value={project.client?.documento ?? null} />
              <InfoRow label="Contato" value={project.client?.contato ?? null} />
              <InfoRow label="E-mail" value={project.client?.email ?? null} />
              <InfoRow label="Telefone" value={project.client?.telefone ?? null} />
            </dl>
          </section>
        </div>

        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface lg:col-span-3">
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            <Users className="size-4 text-brand-blue dark:text-brand-300" />
            Equipe
          </h2>
          {project.membros.length === 0 ? (
            <p className="mt-2 text-sm text-brand-950/60 dark:text-white/60">
              Nenhum membro alocado ainda.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {project.membros.map((member) => (
                <MemberCard key={member.memberId} member={member} />
              ))}
            </div>
          )}
        </section>

        {canViewContracts && (
          <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface lg:col-span-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
                Contratos
              </h2>
              {canManageContracts && (
                <Link
                  to={`/admin/contratos/novo?projetoId=${project.id}`}
                  className="text-xs font-semibold text-brand-blue hover:underline dark:text-brand-200"
                >
                  Novo contrato
                </Link>
              )}
            </div>

            {contracts.length === 0 ? (
              <p className="mt-2 text-sm text-brand-950/60 dark:text-white/60">
                Nenhum contrato cadastrado para este projeto.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {contracts.map((contract) => (
                  <li
                    key={contract.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-admin border border-brand-blue-100 px-3 py-2 dark:border-admin-border"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-brand-950 dark:text-white">
                        {contractTypes[contract.tipo]} · {formatCurrency(contract.valor)}
                      </span>
                      <span className="block text-[11px] text-brand-950/60 dark:text-white/60">
                        {contract.descricao || "Sem descrição"} · {contractStatuses[contract.status]}
                      </span>
                    </span>
                    <Link
                      to={`/admin/contratos/${contract.id}/editar`}
                      className="shrink-0 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-200"
                    >
                      Abrir
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      <ConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void confirmDelete()}
        title="Excluir projeto"
        message={`Tem certeza que deseja excluir "${project.nome}"? Essa ação não pode ser desfeita.`}
      />
    </div>
  );
}
