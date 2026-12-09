import { useId } from "react";

export type ChartPoint = {
  label: string;
  value: number;
  caption?: string;
};

type EvolutionChartProps = {
  points: ChartPoint[];
  emptyMessage?: string;
  valueSuffix?: string;
  height?: number;
};

const WIDTH = 760;
const PADDING = { top: 24, right: 24, bottom: 44, left: 64 };

export function EvolutionChart({
  points,
  emptyMessage = "Sem dados para exibir no ciclo.",
  valueSuffix = "pts",
  height = 260,
}: EvolutionChartProps) {
  const gradientId = useId().replace(/:/g, "");

  if (points.length === 0) {
    return (
      <div
        className="flex h-56 items-center justify-center rounded-admin border border-dashed border-admin-border px-6 text-center text-sm text-admin-muted"
        role="img"
        aria-label={emptyMessage}
      >
        {emptyMessage}
      </div>
    );
  }

  const values = points.map((point) => point.value);
  const rawMin = Math.min(0, ...values);
  const rawMax = Math.max(1, ...values);
  const range = rawMax - rawMin || 1;
  const min = rawMin === 0 ? 0 : rawMin - range * 0.1;
  const max = rawMax + range * 0.12;
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = height - PADDING.top - PADDING.bottom;
  const plotBottom = PADDING.top + plotHeight;

  const xAt = (index: number) =>
    PADDING.left +
    (points.length === 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth);
  const yAt = (value: number) =>
    PADDING.top + ((max - value) / (max - min || 1)) * plotHeight;

  const coords = points.map((point, index) => ({
    ...point,
    x: xAt(index),
    y: yAt(point.value),
  }));

  const linePath = coords
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${plotBottom} L ${coords[0].x} ${plotBottom} Z`;

  const gridLines = Array.from({ length: 5 }, (_, index) => {
    const ratio = index / 4;
    const value = max - (max - min) * ratio;
    return { value, y: PADDING.top + plotHeight * ratio };
  });

  const labelStep = Math.max(1, Math.ceil(points.length / 8));
  const visibleLabels = coords.filter(
    (_, index) => index % labelStep === 0 || index === coords.length - 1
  );

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Gráfico de evolução da pontuação"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-brand-violet)"
              stopOpacity="0.28"
            />
            <stop
              offset="100%"
              stopColor="var(--color-brand-violet)"
              stopOpacity="0.02"
            />
          </linearGradient>
        </defs>

        <g className="text-admin-border">
          {gridLines.map((line) => (
            <g key={line.y}>
              <line
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={line.y}
                y2={line.y}
                stroke="currentColor"
                strokeDasharray="4 5"
                strokeWidth="1"
              />
              <text
                x={PADDING.left - 10}
                y={line.y + 4}
                textAnchor="end"
                className="fill-admin-muted text-[11px]"
              >
                {new Intl.NumberFormat("pt-BR", {
                  maximumFractionDigits: 0,
                }).format(line.value)}
              </text>
            </g>
          ))}
        </g>

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="var(--color-brand-violet)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4.5"
              fill="var(--color-brand-violet)"
            >
              <title>
                {point.caption ?? point.label}:{" "}
                {new Intl.NumberFormat("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }).format(point.value)}{" "}
                {valueSuffix}
              </title>
            </circle>
            <circle
              cx={point.x}
              cy={point.y}
              r="8"
              fill="var(--color-brand-violet)"
              opacity="0.12"
            />
          </g>
        ))}

        {visibleLabels.map((point, index) => (
          <text
            key={`${point.label}-label-${index}`}
            x={point.x}
            y={height - 16}
            textAnchor="middle"
            className="fill-admin-muted text-[11px]"
          >
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
