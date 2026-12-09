import { cn } from "@/lib/utils";

const RADIUS = 54;
const WIDTH = RADIUS * Math.sqrt(3);
const HALF_WIDTH = WIDTH / 2;
const VERTICAL = RADIUS * 1.5;

const cells = [
  { x: 0, y: 0, tone: "blue" as const },
  { x: WIDTH, y: 0, tone: "outline" as const },
  { x: -WIDTH, y: 0, tone: "outline" as const },
  { x: HALF_WIDTH, y: VERTICAL, tone: "purple" as const },
  { x: -HALF_WIDTH, y: VERTICAL, tone: "outline" as const },
  { x: HALF_WIDTH, y: -VERTICAL, tone: "outline" as const },
  { x: -HALF_WIDTH, y: -VERTICAL, tone: "outline" as const },
];

function hexPoints(cx: number, cy: number, radius: number) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 180) * (60 * index - 30);
    return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
  }).join(" ");
}

const fills = {
  blue: {
    fill: "rgba(20, 92, 238, 0.28)",
    stroke: "rgba(184, 204, 255, 0.45)",
  },
  purple: {
    fill: "rgba(172, 7, 230, 0.24)",
    stroke: "rgba(233, 213, 255, 0.45)",
  },
  outline: {
    fill: "transparent",
    stroke: "rgba(255, 255, 255, 0.14)",
  },
};

export function HexagonDecor({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 520 520"
      className={cn("pointer-events-none absolute", className)}
    >
      <g transform="translate(260 260)">
        {cells.map((cell, index) => {
          const tone = fills[cell.tone];
          return (
            <polygon
              key={index}
              points={hexPoints(cell.x, cell.y, RADIUS)}
              fill={tone.fill}
              stroke={tone.stroke}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          );
        })}

        <polygon
          points={hexPoints(0, 0, RADIUS * 0.58)}
          fill="none"
          stroke="rgba(255, 255, 255, 0.22)"
          strokeWidth="1"
        />

        <circle cx={0} cy={0} r="5" fill="rgba(216, 180, 254, 0.7)" />
      </g>
    </svg>
  );
}
