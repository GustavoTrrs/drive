import { useEffect, useState } from "react";
import { CheckCircle2, Pencil, Plus, Receipt, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { toAppErrorDetails } from "@/lib/appError";
import { formatCurrency } from "@/services/contracts.service";
import {
  deleteInstallment,
  getContractInstallments,
  installmentStatuses,
  updateInstallment,
  type Installment,
  type InstallmentStatus,
} from "@/services/installments.service";
import { GenerateInstallmentsModal } from "./GenerateInstallmentsModal";
import { InstallmentEditModal } from "./InstallmentEditModal";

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

export function InstallmentsSection({ contractId }: { contractId: number }) {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("CONTRACTS_MANAGE");

  const [installments, setInstallments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [editing, setEditing] = useState<Installment | null>(null);
  const [deleting, setDeleting] = useState<Installment | null>(null);

  useEffect(() => {
    let active = true;

    getContractInstallments(contractId)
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
  }, [contractId, reload]);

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

  const total = installments.reduce((sum, item) => sum + item.valor, 0);
  const pago = installments
    .filter((item) => item.status === "PAGO")
    .reduce((sum, item) => sum + item.valor, 0);

  return (
    <section className="rounded-admin border border-brand-blue-100 bg-white p-5 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            <Receipt className="size-4 text-brand-blue dark:text-brand-300" />
            Faturas
          </h2>
          <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
            {installments.length} fatura(s) · total {formatCurrency(total)} · pago{" "}
            {formatCurrency(pago)}
          </p>
        </div>
        {canManage && (
          <Button
            type="button"
            onClick={() => setGenerateOpen(true)}
            className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            <Plus className="size-4" />
            Gerar faturas
          </Button>
        )}
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-admin bg-brand-blue-50/60 dark:bg-admin-surface-hover"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-admin border border-brand-blue-100 p-4 text-sm dark:border-admin-border">
            Não foi possível carregar as faturas.
            <button
              type="button"
              onClick={() => setReload((token) => token + 1)}
              className="ml-2 font-semibold text-brand-blue hover:underline dark:text-brand-200"
            >
              Tentar novamente
            </button>
          </div>
        ) : installments.length === 0 ? (
          <p className="rounded-admin border border-dashed border-brand-blue-200 px-4 py-6 text-center text-sm text-brand-950/60 dark:border-admin-border dark:text-white/60">
            Nenhuma fatura gerada. Use “Gerar faturas” para criar as parcelas do contrato.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wide text-brand-950/50 dark:text-white/50">
                  <th className="pb-2 pr-3 font-semibold">#</th>
                  <th className="pb-2 pr-3 font-semibold">Competência</th>
                  <th className="pb-2 pr-3 font-semibold">Vencimento</th>
                  <th className="pb-2 pr-3 font-semibold">Valor</th>
                  <th className="pb-2 pr-3 font-semibold">Status</th>
                  <th className="pb-2 pr-3 font-semibold">Anotação</th>
                  {canManage && <th className="pb-2 font-semibold" />}
                </tr>
              </thead>
              <tbody>
                {installments.map((installment) => (
                  <tr
                    key={installment.id}
                    className="border-t border-brand-blue-100 text-brand-950 dark:border-admin-border dark:text-white"
                  >
                    <td className="py-2 pr-3">{installment.numero}</td>
                    <td className="py-2 pr-3 text-xs">{installment.competencia}</td>
                    <td className="py-2 pr-3 text-xs">{fmtDate(installment.vencimento)}</td>
                    <td className="py-2 pr-3 font-medium">{formatCurrency(installment.valor)}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={cn(
                          "rounded-admin border px-2 py-0.5 text-[10px] font-semibold",
                          statusBadge[installment.status]
                        )}
                      >
                        {installmentStatuses[installment.status]}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate py-2 pr-3 text-xs text-brand-950/70 dark:text-white/70">
                      {installment.anotacao || "—"}
                    </td>
                    {canManage && (
                      <td className="py-2">
                        <div className="flex items-center justify-end gap-1">
                          {installment.status !== "PAGO" && (
                            <button
                              type="button"
                              onClick={() => void markPaid(installment)}
                              title="Marcar como pago"
                              aria-label={`Marcar fatura ${installment.numero} como paga`}
                              className="flex size-8 items-center justify-center rounded-admin text-brand-950/70 hover:bg-emerald-50 hover:text-emerald-700 dark:text-white/70 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
                            >
                              <CheckCircle2 className="size-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditing(installment)}
                            title="Editar"
                            aria-label={`Editar fatura ${installment.numero}`}
                            className="flex size-8 items-center justify-center rounded-admin text-brand-950/70 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-brand-200"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(installment)}
                            title="Excluir"
                            aria-label={`Excluir fatura ${installment.numero}`}
                            className="flex size-8 items-center justify-center rounded-admin text-brand-950/70 hover:bg-red-50 hover:text-red-600 dark:text-white/70 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {generateOpen && (
        <GenerateInstallmentsModal
          contractId={contractId}
          onClose={() => setGenerateOpen(false)}
          onSaved={() => setReload((token) => token + 1)}
        />
      )}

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
    </section>
  );
}
