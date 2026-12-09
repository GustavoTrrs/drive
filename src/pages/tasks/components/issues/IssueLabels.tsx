import { cn } from "@/lib/utils";

const paleta = [
  "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-200",
  "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/40 dark:bg-violet-500/10 dark:text-violet-200",
  "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-500/40 dark:bg-teal-500/10 dark:text-teal-200",
  "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-500/40 dark:bg-pink-500/10 dark:text-pink-200",
  "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-200",
];

function classeDaLabels(label: string) {
  const valor = label.toLocaleLowerCase();

  if (
    valor.includes("prioridade:alta") ||
    valor === "bug" ||
    valor.includes("urgente")
  ) {
    return "border-red-200 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200";
  }
  if (valor.includes("prioridade:media") || valor === "melhoria") {
    return "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200";
  }
  if (valor.includes("prioridade:baixa")) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200";
  }
  if (valor.includes("frontend")) {
    return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/10 dark:text-blue-200";
  }
  if (valor.includes("backend")) {
    return "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/40 dark:bg-cyan-500/10 dark:text-cyan-200";
  }
  if (valor.includes("design")) {
    return "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-500/40 dark:bg-fuchsia-500/10 dark:text-fuchsia-200";
  }

  let hash = 0;
  for (let index = 0; index < valor.length; index += 1) {
    hash = (hash * 31 + valor.charCodeAt(index)) | 0;
  }
  return paleta[Math.abs(hash) % paleta.length];
}

type Props = {
  labels: string[];
  max?: number;
  className?: string;
};

export function IssueLabels({ labels, max = 4, className }: Props) {
  if (labels.length === 0) return null;

  const visiveis = labels.slice(0, max);
  const restantes = labels.length - visiveis.length;

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {visiveis.map((label) => (
        <span
          key={label}
          title={label}
          className={cn(
            "max-w-44 truncate rounded-full border px-2 py-0.5 text-[10px] font-semibold",
            classeDaLabels(label)
          )}
        >
          {label}
        </span>
      ))}
      {restantes > 0 && (
        <span
          title={labels.slice(max).join(", ")}
          className="rounded-full border border-brand-blue-100 px-2 py-0.5 text-[10px] font-semibold text-brand-950/60 dark:border-admin-border dark:text-white/60"
        >
          +{restantes}
        </span>
      )}
    </div>
  );
}
