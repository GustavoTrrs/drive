import { Search, X } from "lucide-react";
import { formatDateTime } from "@/lib/date";
import type {
  GithubLinkFilter,
  GithubStatusFilter,
  GithubTaskFilter,
} from "@/services/github.service";
import type { TaskMember } from "@/services/tasks.service";
import type { Directorate } from "@/services/members.service";

const situacoes: Array<{ value: GithubStatusFilter | ""; label: string }> = [
  { value: "", label: "Todas" },
  { value: "ABERTA", label: "Abertas" },
  { value: "MERGED", label: "Merged" },
  { value: "FECHADA", label: "Fechadas" },
];

const vinculos: Array<{ value: GithubLinkFilter | ""; label: string }> = [
  { value: "", label: "Todos os vínculos" },
  { value: "VINCULADO", label: "Vinculados" },
  { value: "NAO_VINCULADO", label: "Não vinculados" },
];

const tarefas: Array<{ value: GithubTaskFilter | ""; label: string }> = [
  { value: "", label: "Todas as tarefas" },
  { value: "COM_TAREFA", label: "Com tarefa" },
  { value: "SEM_TAREFA", label: "Sem tarefa" },
];

type Props = {
  situacao: GithubStatusFilter | "";
  repo: string;
  repos: string[];
  diretoriaId: number | "";
  directorates: Directorate[];
  membros: TaskMember[];
  memberId: number | "";
  vinculo: GithubLinkFilter | "";
  tarefa: GithubTaskFilter | "";
  busca: string;
  ultimaSync: Date | null;
  total: number;
  onSituacaoChange: (valor: GithubStatusFilter | "") => void;
  onRepoChange: (valor: string) => void;
  onDiretoriaChange: (valor: number | "") => void;
  onMemberChange: (valor: number | "") => void;
  onVinculoChange: (valor: GithubLinkFilter | "") => void;
  onTarefaChange: (valor: GithubTaskFilter | "") => void;
  onBuscaChange: (valor: string) => void;
  onLimpar: () => void;
};

export function PullRequestFilters({
  situacao,
  repo,
  repos,
  diretoriaId,
  directorates,
  membros,
  memberId,
  vinculo,
  tarefa,
  busca,
  ultimaSync,
  total,
  onSituacaoChange,
  onRepoChange,
  onDiretoriaChange,
  onMemberChange,
  onVinculoChange,
  onTarefaChange,
  onBuscaChange,
  onLimpar,
}: Props) {
  const selectClasses =
    "h-10 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white";

  const temFiltro =
    Boolean(situacao) ||
    Boolean(repo) ||
    diretoriaId !== "" ||
    memberId !== "" ||
    Boolean(vinculo) ||
    Boolean(tarefa) ||
    Boolean(busca);

  return (
    <div className="mb-4 rounded-admin border border-brand-blue-100 bg-white p-3 dark:border-admin-border dark:bg-admin-surface">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Buscar pull request</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/50 dark:text-white/50" />
          <input
            value={busca}
            onChange={(event) => onBuscaChange(event.target.value)}
            placeholder="Buscar por título ou autor"
            className="h-10 w-full rounded-admin border border-brand-blue-100 bg-white pl-9 pr-3 text-sm text-brand-950 placeholder:text-brand-950/50 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:placeholder:text-white/50"
          />
        </label>

        <select
          value={situacao}
          onChange={(event) =>
            onSituacaoChange(event.target.value as GithubStatusFilter | "")
          }
          aria-label="Filtrar por status"
          className={selectClasses}
        >
          {situacoes.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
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
          value={memberId}
          onChange={(event) =>
            onMemberChange(event.target.value ? Number(event.target.value) : "")
          }
          aria-label="Filtrar por membro"
          className={selectClasses}
        >
          <option value="">Todos os membros</option>
          {membros.map((membro) => (
            <option key={membro.id} value={membro.id}>
              {membro.nome}
            </option>
          ))}
        </select>

        <select
          value={vinculo}
          onChange={(event) =>
            onVinculoChange(event.target.value as GithubLinkFilter | "")
          }
          aria-label="Filtrar por vínculo"
          className={selectClasses}
        >
          {vinculos.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          value={tarefa}
          onChange={(event) =>
            onTarefaChange(event.target.value as GithubTaskFilter | "")
          }
          aria-label="Filtrar por tarefa"
          className={selectClasses}
        >
          {tarefas.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-brand-950/60 dark:text-white/60">
        <span>
          {total} PR(s) · abertas primeiro ·{" "}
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
