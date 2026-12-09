import { Search, X } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import type {
  GithubIssueCounts,
  GithubIssueStatusFilter,
} from "@/services/github.service";
import type { TaskMember } from "@/services/tasks.service";
import type { Directorate } from "@/services/members.service";

const situacoes: Array<{
  value: GithubIssueStatusFilter | "";
  label: string;
}> = [
  { value: "ABERTA", label: "Abertas" },
  { value: "FECHADA", label: "Fechadas" },
  { value: "", label: "Todas" },
];

type Props = {
  situacao: GithubIssueStatusFilter | "";
  repo: string;
  repos: string[];
  diretoriaId: number | "";
  directorates: Directorate[];
  membros: TaskMember[];
  memberId: number | "";
  busca: string;
  ultimaSync: Date | null;
  total: number;
  counts: GithubIssueCounts;
  onSituacaoChange: (valor: GithubIssueStatusFilter | "") => void;
  onRepoChange: (valor: string) => void;
  onDiretoriaChange: (valor: number | "") => void;
  onMemberChange: (valor: number | "") => void;
  onBuscaChange: (valor: string) => void;
  onLimpar: () => void;
};

export function IssueFilters({
  situacao,
  repo,
  repos,
  diretoriaId,
  directorates,
  membros,
  memberId,
  busca,
  ultimaSync,
  total,
  counts,
  onSituacaoChange,
  onRepoChange,
  onDiretoriaChange,
  onMemberChange,
  onBuscaChange,
  onLimpar,
}: Props) {
  const selectClasses =
    "h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white";

  const temFiltro =
    situacao !== "ABERTA" ||
    Boolean(repo) ||
    diretoriaId !== "" ||
    memberId !== "" ||
    Boolean(busca);

  const projetos = membros.filter((membro) => membro.emProjetos);
  const outros = membros.filter((membro) => !membro.emProjetos);

  return (
    <div className="mb-4 space-y-2">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 2xl:grid-cols-[minmax(0,1fr)_auto_230px_230px_230px]">
        <label className="relative min-w-0">
          <span className="sr-only">Buscar issue</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/60 dark:text-white/60" />
          <input
            value={busca}
            onChange={(event) => onBuscaChange(event.target.value)}
            placeholder="Buscar por título ou autor"
            className="h-11 w-full rounded-admin border border-brand-blue-100 bg-white pl-9 pr-3 text-sm text-brand-950 placeholder:text-brand-950/50 focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
        </label>

        <div
          role="group"
          aria-label="Filtrar por status"
          className="grid h-11 grid-cols-3 overflow-hidden rounded-admin border border-brand-blue-100 bg-white dark:border-brand-electric/30 dark:bg-admin-surface"
        >
          {situacoes.map((item) => {
            const ativo = situacao === item.value;
            const contagem =
              item.value === "ABERTA"
                ? counts.abertas
                : item.value === "FECHADA"
                  ? counts.fechadas
                  : counts.abertas + counts.fechadas;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onSituacaoChange(item.value)}
                aria-pressed={ativo}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold transition-colors",
                  ativo
                    ? "bg-brand-blue text-white dark:bg-brand-violet"
                    : "text-brand-950/75 hover:bg-brand-blue-50 dark:text-white/75 dark:hover:bg-admin-surface-hover"
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    ativo
                      ? "bg-white/20 text-white"
                      : "bg-brand-blue-50 text-brand-950/60 dark:bg-white/10 dark:text-white/60"
                  )}
                >
                  {contagem}
                </span>
              </button>
            );
          })}
        </div>

        <select
          value={diretoriaId}
          onChange={(event) =>
            onDiretoriaChange(event.target.value ? Number(event.target.value) : "")
          }
          aria-label="Filtrar por diretoria"
          className={selectClasses}
        >
          <option value="">Todas as diretorias</option>
          {directorates.map((diretoria) => (
            <option key={diretoria.id} value={diretoria.id}>
              {diretoria.nome}
            </option>
          ))}
        </select>

        <select
          value={repo}
          onChange={(event) => onRepoChange(event.target.value)}
          aria-label="Filtrar por repositório"
          className={selectClasses}
        >
          <option value="">Todos os repositórios</option>
          {repos.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={memberId}
          onChange={(event) =>
            onMemberChange(event.target.value ? Number(event.target.value) : "")
          }
          aria-label="Filtrar por responsável"
          className={selectClasses}
        >
          <option value="">Todos os responsáveis</option>
          {projetos.length > 0 && (
            <optgroup label="Projetos">
              {projetos.map((membro) => (
                <option key={membro.id} value={membro.id}>
                  {membro.nome}
                  {membro.temGithub ? " · GitHub" : ""}
                </option>
              ))}
            </optgroup>
          )}
          {outros.length > 0 && (
            <optgroup label="Outros">
              {outros.map((membro) => (
                <option key={membro.id} value={membro.id}>
                  {membro.nome}
                  {membro.temGithub ? " · GitHub" : ""}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-950/60 dark:text-white/60">
        <span>
          {total} issue(s) ·{" "}
          {situacao === "ABERTA"
            ? "abertas primeiro"
            : situacao === "FECHADA"
              ? "fechadas"
              : "todas"} ·{" "}
          {ultimaSync
            ? `última sincronização: ${formatDateTime(ultimaSync)}`
            : "nenhuma sincronização ainda"}
        </span>
        {temFiltro && (
          <button
            type="button"
            onClick={onLimpar}
            className="inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 px-2 py-1 font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:text-white dark:hover:bg-admin-surface-hover"
          >
            <X className="size-3" />
            Limpar filtros
          </button>
        )}
      </div>
    </div>
  );
}
