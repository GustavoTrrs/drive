export function formatPoints(value: number | null | undefined) {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "-";
  return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR");
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "-";
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function entryNetPoints(entry: {
  totalPoints: number;
  adjustments: { points: number }[];
}) {
  return entry.adjustments.reduce(
    (total, adjustment) => total + adjustment.points,
    entry.totalPoints
  );
}

export function hasReversal(entry: {
  adjustments: { kind: string }[];
}) {
  return entry.adjustments.some((item) => item.kind === "REVERSAL");
}

export function hasAdjustment(entry: {
  adjustments: { kind: string }[];
}) {
  return entry.adjustments.some((item) => item.kind === "ADJUSTMENT");
}

export function initials(name: string | null | undefined) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
