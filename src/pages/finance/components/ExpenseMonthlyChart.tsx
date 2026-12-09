import type { ExpenseSummaryMonth } from "@/services/expenses.service";

const MONTHS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

const WIDTH = 760;
const HEIGHT = 260;
const PADDING = { top: 16, right: 12, bottom: 34, left: 58 };

function shortCurrency(value: number) {
  if (value >= 1000) {
    return `R$ ${(value / 1000).toLocaleString("pt-BR", {
      maximumFractionDigits: 1,
    })}k`;
  }
  return `R$ ${Math.round(value).toLocaleString("pt-BR")}`;
}

function niceMax(value: number) {
  if (value <= 0) return 100;
  const rawStep = value / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 10];
  const step = steps.find((item) => normalized <= item) ?? 10;
  return step * magnitude * 4;
}

type Props = {
  months: ExpenseSummaryMonth[];
};

export function ExpenseMonthlyChart({ months }: Props) {
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const plotBottom = PADDING.top + plotHeight;
  const maxValue = Math.max(1, ...months.map((item) => item.total));
  const scaleMax = niceMax(maxValue);
  const step = plotWidth / MONTHS.length;
  const barWidth = step * 0.56;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(scaleMax * ratio)
  );

  if (months.every((item) => item.total === 0)) {
    return (
      <div className="flex h-56 items-center justify-center rounded-admin border border-dashed border-brand-blue-100 px-6 text-center text-sm text-brand-950/60 dark:border-admin-border dark:text-white/60">
        Nenhuma despesa lançada neste ano.
      </div>
    );
  }

  return (
    <div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label="Despesas por mês, separadas entre pagas, em aberto e atrasadas"
      >
        {ticks.map((tick) => {
          const y = plotBottom - (tick / scaleMax) * plotHeight;
          return (
            <g key={tick}>
              <line
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-brand-blue-100 dark:text-white/10"
                strokeDasharray={tick === 0 ? undefined : "3 4"}
              />
              <text
                x={PADDING.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-current text-[11px] text-brand-950/55 dark:text-white/55"
              >
                {shortCurrency(tick)}
              </text>
            </g>
          );
        })}

        {months.map((month, index) => {
          const x =
            PADDING.left + index * step + (step - barWidth) / 2;
          const segments = [
            { value: month.pago, color: "#10b981", nome: "pago" },
            { value: month.aberto, color: "#f59e0b", nome: "em aberto" },
            { value: month.atrasado, color: "#ef4444", nome: "atrasado" },
          ];
          let cursor = plotBottom;
          return (
            <g key={month.mes}>
              <title>
                {`${MONTHS[index]}: pago R$ ${month.pago.toFixed(
                  2
                )} · em aberto R$ ${month.aberto.toFixed(
                  2
                )} · atrasado R$ ${month.atrasado.toFixed(2)}`}
              </title>
              {segments.map((segment) => {
                const height = (segment.value / scaleMax) * plotHeight;
                if (height <= 0) return null;
                cursor -= height;
                return (
                  <rect
                    key={segment.nome}
                    x={x}
                    y={cursor}
                    width={barWidth}
                    height={height}
                    rx={2}
                    fill={segment.color}
                    opacity={0.92}
                  />
                );
              })}
              <text
                x={x + barWidth / 2}
                y={HEIGHT - 12}
                textAnchor="middle"
                className="fill-current text-[11px] text-brand-950/60 dark:text-white/60"
              >
                {MONTHS[index]}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-brand-950/70 dark:text-white/70">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-emerald-500" />
          Pago
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-amber-500" />
          Em aberto
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-red-500" />
          Atrasado
        </span>
      </div>
    </div>
  );
}
