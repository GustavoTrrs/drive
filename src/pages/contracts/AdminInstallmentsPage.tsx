import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Building2, Receipt, Search, Server, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { formatCurrency } from "@/services/contracts.service";
import {
  deleteInstallment,
  getInstallments,
  refreshOverdueInstallments,
  installmentStatuses,
  monthKey,
  updateInstallment,
  type Installment,
  type InstallmentStatus,
} from "@/services/installments.service";
import { getClient, getProjects, type ProjectSummary } from "@/services/projects.service";
import { parseClientId } from "@/lib/clientData";
import { InstallmentEditModal } from "./components/InstallmentEditModal";

const statusBadge: Record<InstallmentStatus, string> = {
  PENDENTE:
    "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-200",
  PAGO:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200",
  ATRASADO:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300",
};

function fmtDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

export default function AdminInstallmentsPage() {
  const { hasPermission } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const canManage = hasPermission("CONTRACTS_MANAGE");

  const [installments, setInstallments] = useState<Installment[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  const [status, setStatus] = useState<InstallmentStatus | "">("");
  const [projetoId, setProjetoId] = useState<number | "">("");
  const clienteId = useMemo(
    () => parseClientId(searchParams.get("clienteId")),
    [searchParams]
  );
  const [clienteNome, setClienteNome] = useState<string | null>(null);
  const [mes, setMes] = useState(() =>
    searchParams.get("clienteId") ? "" : monthKey()
  );
  const [busca, setBusca] = useState("");
  const [editing, setEditing] = useState<Installment | null>(null);
  const [deleting, setDeleting] = useState<Installment | null>(null);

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

    getInstallments({ status, projetoId, mes, clienteId })
      .then((data) => {
        if (!active) return;
        setInstallments(data);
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
  }, [status, projetoId, mes, clienteId, reload]);

  const filtered = useMemo(() => {
    const term = busca.trim().toLowerCase();
    if (!term) return installments;
    return installments.filter((item) =>
      `${item.projectNome ?? ""} ${item.clientNome ?? ""}`.toLowerCase().includes(term)
    );
  }, [installments, busca]);

  const totals = useMemo(() => {
    const total = filtered.reduce((sum, item) => sum + item.valor, 0);
    const pago = filtered
      .filter((item) => item.status === "PAGO")
      .reduce((sum, item) => sum + item.valor, 0);
    const aberto = filtered
      .filter((item) => item.status !== "PAGO")
      .reduce((sum, item) => sum + item.valor, 0);
    return { total, pago, aberto };
  }, [filtered]);

  async function refreshOverdue() {
    try {
      const result = await refreshOverdueInstallments();
      toast.success(
        result.atualizadas === 0
          ? "Nenhuma fatura vencida."
          : `${result.atualizadas} fatura(s) marcada(s) como atrasada(s).`
      );
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível atualizar os atrasos.").message);
    }
  }

  async function markPaid(installment: Installment) {
    try {
      await updateInstallment(installment.id, {
        valor: installment.valor,
        vencimento: installment.vencimento,
        status: "PAGO",
        pagoEm: new Date().toISOString().slice(0, 10),
        anotacao: installment.anotacao ?? "",
      });
      toast.success("Fatura marcada como paga.");
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível atualizar a fatura.").message);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteInstallment(deleting.id);
      toast.success("Fatura excluída.");
      setDeleting(null);
      setReload((token) => token + 1);
    } catch (error: unknown) {
      toast.error(toAppErrorDetails(error, "Não foi possível excluir a fatura.").message);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
          Faturas
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/85">
          Faturas dos contratos por competência. Marque como paga e registre a anotação
          do que foi combinado.
        </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasPermission("EXPENSES_VIEW") && (
            <Link
              to="/admin/despesas"
              className="inline-flex w-fit items-center gap-2 rounded-admin border border-brand-blue-100 px-4 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Server className="size-4" />
              Serviços e despesas
            </Link>
          )}
          {canManage && (
            <button
              type="button"
              onClick={() => void refreshOverdue()}
              className="inline-flex w-fit items-center gap-2 rounded-admin border border-brand-blue-100 px-4 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              Atualizar atrasos
            </button>
          )}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-admin border border-brand-blue-100 bg-white p-3 dark:border-admin-border dark:bg-admin-surface">
          <p className="text-xs text-brand-950/60 dark:text-white/60">Total no mês</p>
          <p className="mt-0.5 text-lg font-bold text-brand-950 dark:text-white">
            {formatCurrency(totals.total)}
          </p>
        </div>
        <div className="rounded-admin border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <p className="text-xs text-emerald-800 dark:text-emerald-200">Recebido</p>
          <p className="mt-0.5 text-lg font-bold text-emerald-700 dark:text-emerald-200">
            {formatCurrency(totals.pago)}
          </p>
        </div>
        <div className="rounded-admin border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
          <p className="text-xs text-amber-800 dark:text-amber-200">Em aberto</p>
          <p className="mt-0.5 text-lg font-bold text-amber-700 dark:text-amber-200">
            {formatCurrency(totals.aberto)}
          </p>
        </div>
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
          onChange={(event) => setStatus(event.target.value as InstallmentStatus | "")}
          aria-label="Filtrar por status"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        >
          <option value="">Todos os status</option>
          {Object.entries(installmentStatuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={projetoId}
          onChange={(event) => setProjetoId(event.target.value ? Number(event.target.value) : "")}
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

        <Input
          type="month"
          value={mes}
          onChange={(event) => setMes(event.target.value)}
          aria-label="Filtrar por mês"
          className="h-11 rounded-admin border-brand-blue-100 bg-white px-3 text-brand-950 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        />
      </div>

      <div className="min-h-[200px] space-y-2">
        {loading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
            <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Não foi possível carregar as faturas
            </p>
            <button
              type="button"
              onClick={() => setReload((token) => token + 1)}
              className="mt-4 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
            >
              Tentar novamente
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-10 text-center dark:border-admin-border dark:bg-admin-surface/60">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <Receipt className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Nenhuma fatura no período
            </p>
            <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
              Gere as faturas dentro de um contrato para acompanhar aqui.
            </p>
            <Link
              to="/admin/contratos"
              className="mt-5 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              Ver contratos
            </Link>
          </div>
        ) : (
          filtered.map((installment) => (
            <article
              key={installment.id}
              className="rounded-admin border border-brand-blue-100 bg-white p-3.5 shadow-card dark:border-admin-border dark:bg-admin-surface"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-brand-950 dark:text-white">
                      {installment.projectNome ?? "Sem projeto"}
                    </span>
                    <span
                      className={cn(
                        "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                        statusBadge[installment.status]
                      )}
                    >
                      {installmentStatuses[installment.status]}
                    </span>
                    <span className="text-xs text-brand-950/60 dark:text-white/60">
                      {installment.clientNome ?? "Sem cliente"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
                    Fatura {installment.numero} · {installment.competencia} · vence{" "}
                    {fmtDate(installment.vencimento)} ·{" "}
                    <strong className="text-brand-950 dark:text-white">
                      {formatCurrency(installment.valor)}
                    </strong>
                    {installment.anotacao ? ` · ${installment.anotacao}` : ""}
                  </p>
                </div>

                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    {installment.status !== "PAGO" && (
                      <button
                        type="button"
                        onClick={() => void markPaid(installment)}
                        className="rounded-admin border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                      >
                        Marcar paga
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditing(installment)}
                      className="rounded-admin px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:text-brand-200 dark:hover:bg-admin-surface-hover"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(installment)}
                      className="rounded-admin px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10"
                    >
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {editing && (
        <InstallmentEditModal
          installment={editing}
          onClose={() => setEditing(null)}
          onSaved={() => setReload((token) => token + 1)}
        />
      )}

      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title="Excluir fatura"
        message={`Tem certeza que deseja excluir a fatura ${deleting?.numero ?? ""}?`}
      />
    </div>
  );
}
