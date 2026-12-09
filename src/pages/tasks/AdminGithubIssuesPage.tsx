import { useEffect, useState } from "react";
import { Pagination } from "@/components/shared/Pagination";
import { useAuth } from "@/contexts/AuthContext";
import type {
  GithubIssue,
  GithubIssueStatusFilter,
} from "@/services/github.service";
import { TasksTabs } from "./components/TasksTabs";
import { PullRequestsAlerts } from "./components/pull-requests/PullRequestsAlerts";
import { CreateTaskFromIssueModal } from "./components/issues/CreateTaskFromIssueModal";
import { IssueDetailModal } from "./components/issues/IssueDetailModal";
import { IssueFilters } from "./components/issues/IssueFilters";
import { IssueList } from "./components/issues/IssueList";
import { IssuesEmptyState } from "./components/issues/IssuesEmptyState";
import { IssuesHeader } from "./components/issues/IssuesHeader";
import { useGithubIssueSync } from "./hooks/useGithubIssueSync";
import { useGithubIssues } from "./hooks/useGithubIssues";
import { useMemberOptions } from "./hooks/useMemberOptions";

export default function AdminGithubIssuesPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("TASKS_MANAGE");

  const [situacao, setSituacao] = useState<GithubIssueStatusFilter | "">(
    "ABERTA"
  );
  const [repo, setRepo] = useState("");
  const [memberId, setMemberId] = useState<number | "">("");
  const [busca, setBusca] = useState("");
  const [buscaDebounced, setBuscaDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [criandoTarefa, setCriandoTarefa] = useState<GithubIssue | null>(null);
  const [detalhe, setDetalhe] = useState<GithubIssue | null>(null);

  useEffect(() => {
    const termo = busca.trim();
    if (termo === buscaDebounced) return;

    const timer = setTimeout(() => {
      setBuscaDebounced(termo);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [busca, buscaDebounced]);

  const membros = useMemberOptions();
  const lista = useGithubIssues({
    situacao,
    repo,
    memberId: memberId === "" ? null : memberId,
    busca: buscaDebounced,
    page,
  });
  const sync = useGithubIssueSync(() => {
    setPage(1);
    lista.refresh();
  });

  function mudarFiltro(aplicar: () => void) {
    aplicar();
    setPage(1);
  }

  function limparFiltros() {
    setSituacao("ABERTA");
    setRepo("");
    setMemberId("");
    setBusca("");
    setBuscaDebounced("");
    setPage(1);
  }

  const filtrosAtivos =
    situacao !== "ABERTA" ||
    Boolean(repo) ||
    memberId !== "" ||
    Boolean(buscaDebounced);

  const tituloLista =
    situacao === "ABERTA"
      ? "Issues abertas"
      : situacao === "FECHADA"
        ? "Issues fechadas"
        : "Todas as issues";

  function abrirCriacaoTarefa(issue: GithubIssue) {
    setDetalhe(null);
    setCriandoTarefa(issue);
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <IssuesHeader
        canManage={canManage}
        syncing={sync.syncing}
        onSync={() => void sync.sincronizar()}
      />

      <TasksTabs scope="projetos" active="issues" />

      <PullRequestsAlerts
        tokenConfigurado={sync.status?.tokenConfigurado ?? null}
        erroRepo={sync.erroRepo}
      />

      <IssueFilters
        situacao={situacao}
        repo={repo}
        repos={sync.repos}
        membros={membros}
        memberId={memberId}
        busca={busca}
        ultimaSync={sync.ultimaSync}
        total={lista.totalElements}
        counts={lista.counts}
        onSituacaoChange={(valor) => mudarFiltro(() => setSituacao(valor))}
        onRepoChange={(valor) => mudarFiltro(() => setRepo(valor))}
        onMemberChange={(valor) => mudarFiltro(() => setMemberId(valor))}
        onBuscaChange={setBusca}
        onLimpar={limparFiltros}
      />

      {lista.loading ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : lista.error ? (
        <div className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {lista.error}
        </div>
      ) : lista.issues.length === 0 ? (
        <IssuesEmptyState
          filtrado={
            filtrosAtivos || lista.counts.abertas + lista.counts.fechadas > 0
          }
          onLimpar={limparFiltros}
        />
      ) : (
        <>
          <IssueList
            issues={lista.issues}
            canManage={canManage}
            titulo={tituloLista}
            total={lista.totalElements}
            onCreateTask={abrirCriacaoTarefa}
            onOpen={setDetalhe}
          />
          <Pagination
            currentPage={page}
            totalPages={lista.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {detalhe && (
        <IssueDetailModal
          issue={detalhe}
          canManage={canManage}
          onClose={() => setDetalhe(null)}
          onCreateTask={abrirCriacaoTarefa}
        />
      )}

      {criandoTarefa && (
        <CreateTaskFromIssueModal
          issue={criandoTarefa}
          onClose={() => setCriandoTarefa(null)}
          onCreated={() => {
            setCriandoTarefa(null);
            lista.refresh();
          }}
        />
      )}
    </div>
  );
}
