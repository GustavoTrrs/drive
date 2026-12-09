import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRightLeft,
  Building2,
  CalendarClock,
  FileText,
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
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import {
  contractFinancialStatuses,
  contractStatuses,
  contractTypes,
  deleteContract,
  formatCurrency,
  getContracts,
  renewContract,
  type Contract,
  type ContractFinancialStatus,
  type ContractStatus,
} from "@/services/contracts.service";
import { getClient, getProjects, type ProjectSummary } from "@/services/projects.service";
import { parseClientId } from "@/lib/clientData";

function fmtDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

const financialBadge: Record<ContractFinancialStatus, string> = {
  A_FATURAR:
    "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-200",
  FATURADO:
    "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200",
  RECEBIDO:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  ATRASADO:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300",
};

type PendingAction = { type: "delete" | "renew"; contract: Contract } | null;

export default function AdminContractsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasPermission } = useAuth();
  const canManage = hasPermission("CONTRACTS_MANAGE");

  const [contracts, setContracts] = useState<Contract[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [action, setAction] = useState<PendingAction>(null);

  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState<ContractStatus | "">("");
  const [statusFinanceiro, setStatusFinanceiro] = useState<ContractFinancialStatus | "">("");
  const [projetoId, setProjetoId] = useState<number | "">("");
  const clienteId = useMemo(
    () => parseClientId(searchParams.get("clienteId")),
    [searchParams]
  );
  const [clienteNome, setClienteNome] = useState<string | null>(null);

  useEffect(() => {
    getProjects().then((data) => setProjects(data.items)).catch(() => undefined);
  }, []);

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

  function clearClientFilter() {
    const next = new URLSearchParams(searchParams);
    next.delete("clienteId");
    setSearchParams(next, { replace: true });
  }

  useEffect(() => {
    let active = true;

    getContracts({ busca, status, statusFinanceiro, projetoId, clienteId })
      .then((data) => {
        if (!active) return;
        setContracts(data);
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
  }, [busca, status, statusFinanceiro, projetoId, clienteId, reloadToken]);

  const total = useMemo(
    () =>
      contracts.reduce((sum, contract) => sum + (contract.status === "ATIVO" ? contract.valor : 0), 0),
    [contracts]
  );

  async function runAction() {
    if (!action) return;
    try {
      if (action.type === "delete") {
        await deleteContract(action.contract.id);
        toast.success("Contrato excluído.");
      } else {
        await renewContract(action.contract.id);
        toast.success("Contrato renovado.");
      }
      setAction(null);
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível concluir a ação.").message);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Contratos
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
            Contratos por projeto: desenvolvimento, manutenção, hospedagem e suporte.
          </p>
        </div>
        {canManage && (
          <Link
            to="/admin/contratos/novo"
            className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
          >
            <Plus className="size-4" />
            Novo contrato
          </Link>
        )}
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

      <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por projeto ou descrição"
            className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as ContractStatus | "")}
          aria-label="Filtrar por status do contrato"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        >
          <option value="">Todos os status</option>
          {Object.entries(contractStatuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={statusFinanceiro}
          onChange={(event) =>
            setStatusFinanceiro(event.target.value as ContractFinancialStatus | "")
          }
          aria-label="Filtrar por status financeiro"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        >
          <option value="">Status financeiro</option>
          {Object.entries(contractFinancialStatuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={projetoId}
          onChange={(event) =>
            setProjetoId(event.target.value ? Number(event.target.value) : "")
          }
          aria-label="Filtrar por projeto"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white sm:col-span-2 lg:col-span-1"
        >
          <option value="">Todos os projetos</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.nome}
            </option>
          ))}
        </select>
      </div>

      <p className="mb-4 text-sm text-brand-950/60 dark:text-white/60">
        {contracts.length} contrato(s) listado(s) · total ativo{" "}
        <strong className="text-brand-950 dark:text-white">{formatCurrency(total)}</strong>
      </p>

      <div className="min-h-[200px] space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
            <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Não foi possível carregar os contratos
            </p>
            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              className="mt-4 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
            >
              Tentar novamente
            </button>
          </div>
        ) : contracts.length === 0 ? (
          <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-10 text-center dark:border-admin-border dark:bg-admin-surface/60">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <FileText className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Nenhum contrato encontrado
            </p>
            <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
              Cadastre um contrato a partir de um projeto.
            </p>
          </div>
        ) : (
          contracts.map((contract) => (
            <article
              key={contract.id}
              className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-base font-semibold text-brand-950 dark:text-white">
                      {contract.projectNome ?? "Sem projeto"}
                    </span>
                    <span className="rounded-admin border border-brand-blue-100 px-2 py-0.5 text-[10px] font-semibold text-brand-950/70 dark:border-admin-border dark:text-white/70">
                      {contractTypes[contract.tipo]}
                    </span>
                    <span className="rounded-admin border border-brand-blue-100 px-2 py-0.5 text-[10px] font-semibold text-brand-950/70 dark:border-admin-border dark:text-white/70">
                      {contractStatuses[contract.status]}
                    </span>
                    <span
                      className={cn(
                        "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                        financialBadge[contract.statusFinanceiro]
                      )}
                    >
                      {contractFinancialStatuses[contract.statusFinanceiro]}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
                    {contract.clientNome ?? "Sem cliente"}
                    {contract.descricao ? ` · ${contract.descricao}` : ""}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-950/65 dark:text-white/65">
                    <span className="font-semibold text-brand-950 dark:text-white">
                      {formatCurrency(contract.valor)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="size-3.5" />
                      {fmtDate(contract.inicio)} → {fmtDate(contract.fim)}
                    </span>
                    {contract.parcelas ? <span>{contract.parcelas} parcelas</span> : null}
                  </div>
                </div>

                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    {(contract.tipo === "MANUTENCAO" || contract.tipo === "HOSPEDAGEM") && (
                      <button
                        type="button"
                        onClick={() => setAction({ type: "renew", contract })}
                        title="Renovar contrato"
                        aria-label={`Renovar contrato ${contract.id}`}
                        className="flex size-9 items-center justify-center rounded-admin text-brand-950/70 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
                      >
                        <ArrowRightLeft className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/contratos/${contract.id}/editar`)}
                      title="Editar"
                      aria-label={`Editar contrato ${contract.id}`}
                      className="flex size-9 items-center justify-center rounded-admin text-brand-950/70 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAction({ type: "delete", contract })}
                      title="Excluir"
                      aria-label={`Excluir contrato ${contract.id}`}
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
        isOpen={!!action}
        onClose={() => setAction(null)}
        onConfirm={() => void runAction()}
        title={action?.type === "renew" ? "Renovar contrato" : "Excluir contrato"}
        message={
          action?.type === "renew"
            ? `Será criado um novo contrato a partir de "${action.contract.projectNome}" e o atual será encerrado. Continuar?`
            : `Tem certeza que deseja excluir o contrato de "${action?.contract.projectNome ?? ""}"?`
        }
      />
    </div>
  );
}
