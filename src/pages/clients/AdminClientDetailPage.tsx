import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  FileText,
  FolderKanban,
  Pencil,
  Plus,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  getClient,
  getProjects,
  projectStatuses,
  type Client,
  type ProjectSummary,
} from "@/services/projects.service";
import {
  formatCurrency,
  getContracts,
  contractTypes,
  contractStatuses,
  type Contract,
} from "@/services/contracts.service";
import { getInstallments } from "@/services/installments.service";
import { ClientDataSection } from "./components/ClientDataSection";
import { ClientFormModal } from "./components/ClientFormModal";
import { ClientQuickLinks } from "./components/ClientQuickLinks";

function fmtDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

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

export default function AdminClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = useAuth();
  const canManageClients =
    hasPermission("CLIENTS_MANAGE") || hasPermission("PROJECTS_MANAGE");
  const canViewContracts = hasPermission("CONTRACTS_VIEW");

  const [client, setClient] = useState<Client | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [openInstallments, setOpenInstallments] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    Promise.all([
      getClient(Number(id)),
      getProjects({ clienteId: Number(id) }),
      canViewContracts ? getContracts({ clienteId: Number(id) }) : Promise.resolve([]),
      canViewContracts
        ? getInstallments({ clienteId: Number(id), mes: "" })
        : Promise.resolve([]),
    ])
      .then(([clientData, projectList, contractList, installmentList]) => {
        if (!active) return;
        setClient(clientData);
        setProjects(projectList.items);
        setContracts(contractList);
        setOpenInstallments(
          installmentList.filter((item) => item.status !== "PAGO").length
        );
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
  }, [id, canViewContracts]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="h-8 w-40 animate-pulse rounded-admin bg-brand-blue-100/60 dark:bg-admin-surface-hover" />
        <div className="mt-6 h-48 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface" />
      </div>
    );
  }

  if (notFound || !client) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <Building2 className="mx-auto size-10 text-brand-blue dark:text-brand-300" />
        <h1 className="mt-3 font-heading text-2xl font-bold text-brand-950 dark:text-white">
          Cliente não encontrado
        </h1>
        <Link
          to="/admin/clientes"
          className="mt-5 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
        >
          <ArrowLeft className="size-4" />
          Voltar para clientes
        </Link>
      </div>
    );
  }

  const contratosAtivos = contracts.filter((contract) => contract.status === "ATIVO").length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to="/admin/clientes"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue transition-colors hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
      >
        <ArrowLeft className="size-4" />
        Voltar para clientes
      </Link>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            {client.nome}
          </h1>
          <p className="mt-2 text-base text-brand-950/70 dark:text-white/70">
            {projects.length} projeto(s)
            {canViewContracts ? ` · ${contratosAtivos} contrato(s) ativo(s)` : ""}
          </p>
        </div>

        {canManageClients && (
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-admin border border-brand-blue-100 px-4 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            <Pencil className="size-4" />
            Editar cliente
          </button>
        )}
      </div>

      <div className="mt-5">
        <ClientQuickLinks
          clientId={client.id}
          projectsCount={projects.length}
          contractsCount={contratosAtivos}
          openInstallmentsCount={openInstallments}
          showProjects={hasPermission("PROJECTS_VIEW")}
          showFinance={canViewContracts}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
            <Building2 className="size-4 text-brand-blue dark:text-brand-300" />
            Dados
          </h2>
          <dl className="mt-3 space-y-3">
            <InfoRow label="Documento" value={client.documento} />
            <InfoRow label="E-mail" value={client.email} />
            <InfoRow label="Telefone" value={client.telefone} />
            <InfoRow label="Contato" value={client.contato} />
            <InfoRow label="Observações" value={client.observacoes} />
          </dl>
        </section>

        <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
              <FolderKanban className="size-4 text-brand-blue dark:text-brand-300" />
              Projetos
            </h2>
            <Link
              to={`/admin/projetos/novo?clienteId=${client.id}`}
              className="text-xs font-semibold text-brand-blue hover:underline dark:text-brand-200"
            >
              Novo projeto
            </Link>
          </div>

          {projects.length === 0 ? (
            <p className="mt-3 text-sm text-brand-950/60 dark:text-white/60">
              Nenhum projeto cadastrado para este cliente.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="flex items-center justify-between gap-3 rounded-admin border border-brand-blue-100 px-3 py-2 dark:border-admin-border"
                >
                  <span className="min-w-0">
                    <Link
                      to={`/admin/projetos/${project.id}`}
                      className="block truncate text-sm font-medium text-brand-950 hover:text-brand-blue dark:text-white dark:hover:text-brand-200"
                    >
                      {project.nome}
                    </Link>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-brand-950/60 dark:text-white/60">
                      <CalendarClock className="size-3" />
                      {project.prazo ? `Prazo ${fmtDate(project.prazo)}` : "Sem prazo"}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-admin border border-brand-blue-100 px-2 py-0.5 text-[10px] font-semibold text-brand-950/70 dark:border-admin-border dark:text-white/70">
                    {projectStatuses[project.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {canViewContracts && (
          <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface lg:col-span-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-brand-950 dark:text-white">
                <FileText className="size-4 text-brand-blue dark:text-brand-300" />
                Contratos
              </h2>
              {hasPermission("CONTRACTS_MANAGE") && (
                <Link
                  to="/admin/contratos/novo"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline dark:text-brand-200"
                >
                  <Plus className="size-3.5" />
                  Novo contrato
                </Link>
              )}
            </div>

            {contracts.length === 0 ? (
              <p className="mt-3 text-sm text-brand-950/60 dark:text-white/60">
                Nenhum contrato para este cliente.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                      <th className="pb-2 pr-3 font-semibold">Projeto</th>
                      <th className="pb-2 pr-3 font-semibold">Tipo</th>
                      <th className="pb-2 pr-3 font-semibold">Valor</th>
                      <th className="pb-2 pr-3 font-semibold">Vigência</th>
                      <th className="pb-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contracts.map((contract) => (
                      <tr
                        key={contract.id}
                        className="border-t border-brand-blue-100 text-brand-950 dark:border-admin-border dark:text-white"
                      >
                        <td className="py-2 pr-3">{contract.projectNome}</td>
                        <td className="py-2 pr-3">{contractTypes[contract.tipo]}</td>
                        <td className="py-2 pr-3">{formatCurrency(contract.valor)}</td>
                        <td className="py-2 pr-3 text-xs">
                          {fmtDate(contract.inicio)} → {fmtDate(contract.fim)}
                        </td>
                        <td className="py-2">
                          <span
                            className={cn(
                              "rounded-admin px-2 py-0.5 text-[10px] font-semibold",
                              contract.status === "ATIVO"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200"
                                : "bg-slate-50 text-slate-600 dark:bg-slate-500/10 dark:text-slate-300"
                            )}
                          >
                            {contractStatuses[contract.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        <ClientDataSection
          client={client}
          canRequest={canManageClients || hasPermission("CONTRACTS_MANAGE")}
        />
      </div>

      <ClientFormModal
        key={client.id}
        isOpen={editOpen}
        client={client}
        onClose={() => setEditOpen(false)}
        onSaved={(saved) => setClient(saved)}
      />
    </div>
  );
}
