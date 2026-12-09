import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Plus,
  Receipt,
  RefreshCw,
  Repeat,
  Server,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/services/contracts.service";
import {
  serviceCategories,
  type ExpenseSummary,
  type ExpenseSummaryYear,
} from "@/services/expenses.service";
import { ExpenseMonthlyChart } from "./ExpenseMonthlyChart";

type Props = {
  ano: number;
  summary: ExpenseSummary | null;
  loading: boolean;
  error: boolean;
  canManage: boolean;
  onAnoChange: (ano: number) => void;
  onRetry: () => void;
  onNewExpense: () => void;
  onNewService: () => void;
  onVerDespesas: () => void;
  onVerServicos: () => void;
};

function yearsWithCurrent(summary: ExpenseSummary | null, ano: number) {
  const years = new Set<number>([ano]);
  summary?.anos.forEach((item) => years.add(item.ano));
  return [...years].sort((first, second) => second - first);
}

function YearButton({
  item,
  selected,
  onSelect,
}: {
  item: ExpenseSummaryYear;
  selected: boolean;
  onSelect: (ano: number) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.ano)}
      aria-pressed={selected}
      className={cn(
        "min-w-[128px] rounded-admin border px-3 py-2.5 text-left transition-colors",
        selected
          ? "border-brand-blue bg-brand-blue-50 dark:border-brand-electric/50 dark:bg-brand-electric/15"
          : "border-brand-blue-100 bg-white hover:bg-brand-blue-50/60 dark:border-admin-border dark:bg-admin-surface dark:hover:bg-admin-surface-hover"
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-brand-950 dark:text-white">
          {item.ano}
        </span>
        {selected && (
          <span className="rounded-full bg-brand-blue px-1.5 py-0.5 text-[9px] font-bold uppercase text-white dark:bg-brand-violet">
            selecionado
          </span>
        )}
      </span>
      <span className="mt-0.5 block text-xs font-semibold text-brand-950/80 dark:text-white/80">
        {formatCurrency(item.total)}
      </span>
      <span className="mt-0.5 block text-[10px] text-brand-950/50 dark:text-white/50">
        {item.quantidade} despesa{item.quantidade === 1 ? "" : "s"} · pago{" "}
        {formatCurrency(item.pago)}
      </span>
    </button>
  );
}

export function ExpenseOverview({
  ano,
  summary,
  loading,
  error,
  canManage,
  onAnoChange,
  onRetry,
  onNewExpense,
  onNewService,
  onVerDespesas,
  onVerServicos,
}: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
          />
        ))}
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center dark:border-admin-border dark:bg-admin-surface">
        <p className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
          Não foi possível carregar a visão geral
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep"
        >
          <RefreshCw className="size-4" />
          Tentar novamente
        </button>
      </div>
    );
  }

  const { totais, servicos, categorias } = summary;
  const maiorCategoria = Math.max(
    1,
    ...categorias.map((item) => item.total)
  );
  const anos = yearsWithCurrent(summary, ano);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Visão geral de {ano}
          </h2>
          <p className="mt-0.5 text-xs text-brand-950/60 dark:text-white/60">
            Despesas lançadas, pagamentos e custos fixos do ano selecionado.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-brand-950/70 dark:text-white/70">
          Ano
          <select
            value={ano}
            onChange={(event) => onAnoChange(Number(event.target.value))}
            className="h-9 rounded-admin border border-brand-blue-100 bg-white px-2 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
          >
            {anos.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-admin border border-brand-blue-100 bg-white p-3.5 dark:border-admin-border dark:bg-admin-surface">
          <p className="flex items-center gap-1.5 text-xs text-brand-950/60 dark:text-white/60">
            <Repeat className="size-3.5" />
            Custo fixo mensal
          </p>
          <p className="mt-0.5 text-lg font-bold text-brand-950 dark:text-white">
            {formatCurrency(servicos.custoMensalEquivalente)}
          </p>
          <p className="mt-0.5 text-[11px] text-brand-950/50 dark:text-white/50">
            {formatCurrency(servicos.custoMensal)}/mês +{" "}
            {formatCurrency(servicos.custoAnual)}/ano
          </p>
        </div>

        <div className="rounded-admin border border-brand-blue-100 bg-white p-3.5 dark:border-admin-border dark:bg-admin-surface">
          <p className="flex items-center gap-1.5 text-xs text-brand-950/60 dark:text-white/60">
            <CalendarClock className="size-3.5" />
            Custo anual
          </p>
          <p className="mt-0.5 text-lg font-bold text-brand-950 dark:text-white">
            {formatCurrency(servicos.custoAnualEquivalente)}
          </p>
          <p className="mt-0.5 text-[11px] text-brand-950/50 dark:text-white/50">
            {servicos.ativos} ativo{servicos.ativos === 1 ? "" : "s"} ·{" "}
            {servicos.pausados} pausado{servicos.pausados === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-admin border border-emerald-200 bg-emerald-50/60 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <p className="flex items-center gap-1.5 text-xs text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="size-3.5" />
            Pago no ano
          </p>
          <p className="mt-0.5 text-lg font-bold text-emerald-700 dark:text-emerald-200">
            {formatCurrency(totais.pago)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-700/70 dark:text-emerald-200/70">
            de {formatCurrency(totais.total)} lançados
          </p>
        </div>

        <div className="rounded-admin border border-amber-200 bg-amber-50/60 p-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
          <p className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-200">
            <Receipt className="size-3.5" />
            Em aberto no ano
          </p>
          <p className="mt-0.5 text-lg font-bold text-amber-700 dark:text-amber-200">
            {formatCurrency(totais.aberto)}
          </p>
          <p
            className={cn(
              "mt-0.5 text-[11px]",
              totais.atrasado > 0
                ? "text-red-600 dark:text-red-300"
                : "text-amber-700/70 dark:text-amber-200/70"
            )}
          >
            {totais.atrasado > 0
              ? `${formatCurrency(totais.atrasado)} em atraso`
              : "Sem atrasos no ano"}
          </p>
        </div>
      </div>

      <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-base font-semibold text-brand-950 dark:text-white">
            Despesas por mês
          </h3>
          <span className="rounded-full bg-brand-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
            {ano}
          </span>
        </div>
        <ExpenseMonthlyChart months={summary.meses} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-brand-950 dark:text-white">
              Por categoria
            </h3>
            <span className="text-[11px] text-brand-950/50 dark:text-white/50">
              {ano}
            </span>
          </div>

          {categorias.length === 0 ? (
            <p className="py-8 text-center text-sm text-brand-950/60 dark:text-white/60">
              Nenhuma despesa lançada neste ano.
            </p>
          ) : (
            <ul className="space-y-3">
              {categorias.map((item) => (
                <li key={item.categoria}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-brand-950 dark:text-white">
                      {serviceCategories[item.categoria]}
                    </span>
                    <span className="font-semibold text-brand-950 dark:text-white">
                      {formatCurrency(item.total)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-brand-blue-50 dark:bg-white/10">
                    <span
                      className="bg-emerald-500"
                      style={{ width: `${(item.pago / maiorCategoria) * 100}%` }}
                    />
                    <span
                      className="bg-amber-500"
                      style={{ width: `${(item.aberto / maiorCategoria) * 100}%` }}
                    />
                    <span
                      className="bg-red-500"
                      style={{ width: `${(item.atrasado / maiorCategoria) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-brand-950/50 dark:text-white/50">
                    {item.quantidade} despesa{item.quantidade === 1 ? "" : "s"}
                    {item.atrasado > 0
                      ? ` · ${formatCurrency(item.atrasado)} atrasado`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
          <h3 className="mb-3 font-heading text-base font-semibold text-brand-950 dark:text-white">
            Serviços contratados
          </h3>

          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: "Ativos",
                value: servicos.ativos,
                className:
                  "border-emerald-200 bg-emerald-50/60 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
              },
              {
                label: "Pausados",
                value: servicos.pausados,
                className:
                  "border-amber-200 bg-amber-50/60 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
              },
              {
                label: "Cancelados",
                value: servicos.cancelados,
                className:
                  "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-300",
              },
            ].map((item) => (
              <div
                key={item.label}
                className={cn("rounded-admin border p-2.5 text-center", item.className)}
              >
                <p className="text-lg font-bold">{item.value}</p>
                <p className="text-[10px] font-semibold">{item.label}</p>
              </div>
            ))}
          </div>

          <dl className="mt-4 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-brand-950/65 dark:text-white/65">
                Custo mensal ativo
              </dt>
              <dd className="font-semibold text-brand-950 dark:text-white">
                {formatCurrency(servicos.custoMensal)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-brand-950/65 dark:text-white/65">
                Custo anual ativo
              </dt>
              <dd className="font-semibold text-brand-950 dark:text-white">
                {formatCurrency(servicos.custoAnual)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-brand-blue-100 pt-2 dark:border-admin-border">
              <dt className="text-brand-950/65 dark:text-white/65">
                Equivalente mensal
              </dt>
              <dd className="font-semibold text-brand-950 dark:text-white">
                {formatCurrency(servicos.custoMensalEquivalente)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onVerServicos}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Server className="size-4" />
              Ver serviços
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onVerDespesas}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Receipt className="size-4" />
              Ver despesas
            </Button>
            {canManage && (
              <Button
                type="button"
                onClick={onNewService}
                className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
              >
                <Plus className="size-4" />
                Novo serviço
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card dark:border-admin-border dark:bg-admin-surface">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-heading text-base font-semibold text-brand-950 dark:text-white">
            Histórico por ano
          </h3>
          <button
            type="button"
            onClick={onVerDespesas}
            className="text-xs font-semibold text-brand-blue hover:underline dark:text-brand-200"
          >
            Ver lançamentos
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {summary.anos.map((item) => (
            <YearButton
              key={item.ano}
              item={item}
              selected={item.ano === ano}
              onSelect={onAnoChange}
            />
          ))}
        </div>
      </div>

      {canManage && totais.quantidade === 0 && servicos.ativos === 0 && (
        <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white/60 p-8 text-center dark:border-admin-border dark:bg-admin-surface/60">
          <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
            <Wallet className="size-6" />
          </span>
          <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
            Comece cadastrando um serviço
          </p>
          <p className="mt-1 text-sm text-brand-950/70 dark:text-white/70">
            VPS, domínios e softwares viram despesas mensais automáticas.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              onClick={onNewService}
              className="bg-brand-blue text-white hover:bg-brand-blue-deep dark:bg-brand-violet dark:hover:bg-brand-magenta"
            >
              <Plus className="size-4" />
              Novo serviço
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onNewExpense}
              className="border-brand-blue-100 text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Receipt className="size-4" />
              Nova despesa
            </Button>
          </div>
        </div>
      )}

      {totais.atrasado > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-300">
          <AlertTriangle className="size-4" />
          Existem despesas vencidas em {ano}. Use o filtro “Atrasadas” na aba de
          despesas para regularizar.
        </p>
      )}
    </div>
  );
}
