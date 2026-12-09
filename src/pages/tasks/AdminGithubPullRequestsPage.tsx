import { useEffect, useState } from "react";
import { Pagination } from "@/components/shared/Pagination";
import { useAuth } from "@/contexts/AuthContext";
import type {
  GithubLinkFilter,
  GithubPullRequest,
  GithubStatusFilter,
  GithubTaskFilter,
} from "@/services/github.service";
import { getPublicDirectorates } from "@/services/directorates.service";
import type { Directorate } from "@/services/members.service";
import { TasksTabs } from "./components/TasksTabs";
import { CreateTaskFromPullRequestModal } from "./components/pull-requests/CreateTaskFromPullRequestModal";
import { LinkMemberModal } from "./components/pull-requests/LinkMemberModal";
import { LinkTaskModal } from "./components/pull-requests/LinkTaskModal";
import { PullRequestFilters } from "./components/pull-requests/PullRequestFilters";
import { PullRequestList } from "./components/pull-requests/PullRequestList";
import { PullRequestsEmptyState } from "./components/pull-requests/PullRequestsEmptyState";
import { PullRequestsAlerts } from "./components/pull-requests/PullRequestsAlerts";
import { PullRequestsHeader } from "./components/pull-requests/PullRequestsHeader";
import { useMemberOptions } from "./hooks/useMemberOptions";
import { usePullRequests } from "./hooks/usePullRequests";
import { usePullRequestSync } from "./hooks/usePullRequestSync";

export default function AdminGithubPullRequestsPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("TASKS_MANAGE");

  const [situacao, setSituacao] = useState<GithubStatusFilter | "">("");
  const [repo, setRepo] = useState("");
  const [diretoriaId, setDiretoriaId] = useState<number | "">("");
  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [memberId, setMemberId] = useState<number | "">("");
  const [vinculo, setVinculo] = useState<GithubLinkFilter | "">("");
  const [tarefa, setTarefa] = useState<GithubTaskFilter | "">("");
  const [busca, setBusca] = useState("");
  const [buscaDebounced, setBuscaDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [vinculando, setVinculando] = useState<GithubPullRequest | null>(null);
  const [vinculandoTarefa, setVinculandoTarefa] =
    useState<GithubPullRequest | null>(null);
  const [criandoTarefa, setCriandoTarefa] =
    useState<GithubPullRequest | null>(null);

  useEffect(() => {
    const termo = busca.trim();
    if (termo === buscaDebounced) return;

    const timer = setTimeout(() => {
      setBuscaDebounced(termo);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [busca, buscaDebounced]);

  useEffect(() => {
    let active = true;
    getPublicDirectorates()
      .then((data) => {
        if (active) setDirectorates(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const membros = useMemberOptions();
  const lista = usePullRequests({
    situacao,
    repo,
    diretoriaId: diretoriaId === "" ? null : diretoriaId,
    memberId: memberId === "" ? null : memberId,
    vinculo,
    tarefa,
    busca: buscaDebounced,
    page,
  });
  const sync = usePullRequestSync(() => {
    setPage(1);
    lista.refresh();
  });

  function mudarFiltro(aplicar: () => void) {
    aplicar();
    setPage(1);
  }

  function limparFiltros() {
    setSituacao("");
    setRepo("");
    setDiretoriaId("");
    setMemberId("");
    setVinculo("");
    setTarefa("");
    setBusca("");
    setBuscaDebounced("");
    setPage(1);
  }

  const filtrosAtivos =
    Boolean(situacao) ||
    Boolean(repo) ||
    diretoriaId !== "" ||
    memberId !== "" ||
    Boolean(vinculo) ||
    Boolean(tarefa) ||
    Boolean(buscaDebounced);

  const reposVisiveis =
    diretoriaId === ""
      ? sync.repos
      : (sync.status?.repos ?? [])
          .filter((item) => item.diretoriaId === diretoriaId)
          .map((item) => item.repo);

  const tituloLista =
    situacao === "ABERTA"
      ? "Pull requests abertos"
      : situacao === "MERGED"
        ? "Pull requests merged"
        : situacao === "FECHADA"
          ? "Pull requests fechados"
          : "Todos os pull requests";

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PullRequestsHeader
        canManage={canManage}
        syncing={sync.syncing}
        onSync={() => void sync.sincronizar()}
        ultimaSync={sync.ultimaSync}
        repos={sync.status?.repos ?? []}
      />

      <TasksTabs scope="projetos" active="pull-requests" />

      <PullRequestsAlerts
        tokenConfigurado={sync.status?.tokenConfigurado ?? null}
        erroRepo={sync.erroRepo}
      />

      <PullRequestFilters
        situacao={situacao}
        repo={repo}
        repos={reposVisiveis}
        diretoriaId={diretoriaId}
        directorates={directorates}
        membros={membros}
        memberId={memberId}
        vinculo={vinculo}
        tarefa={tarefa}
        busca={busca}
        ultimaSync={sync.ultimaSync}
        total={lista.totalElements}
        onSituacaoChange={(valor) => mudarFiltro(() => setSituacao(valor))}
        onRepoChange={(valor) => mudarFiltro(() => setRepo(valor))}
        onDiretoriaChange={(valor) =>
          mudarFiltro(() => {
            setDiretoriaId(valor);
            setRepo("");
          })
        }
        onMemberChange={(valor) => mudarFiltro(() => setMemberId(valor))}
        onVinculoChange={(valor) => mudarFiltro(() => setVinculo(valor))}
        onTarefaChange={(valor) => mudarFiltro(() => setTarefa(valor))}
        onBuscaChange={setBusca}
        onLimpar={limparFiltros}
      />

      {lista.loading ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : lista.error ? (
        <div className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {lista.error}
        </div>
      ) : lista.pullRequests.length === 0 ? (
        <PullRequestsEmptyState
          filtrado={filtrosAtivos}
          onLimpar={limparFiltros}
        />
      ) : (
        <>
          <PullRequestList
            pullRequests={lista.pullRequests}
            canManage={canManage}
            titulo={tituloLista}
            total={lista.totalElements}
            onLink={setVinculando}
            onLinkTask={setVinculandoTarefa}
            onCreateTask={setCriandoTarefa}
          />
          <Pagination
            currentPage={page}
            totalPages={lista.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {vinculando && (
        <LinkMemberModal
          pr={vinculando}
          onClose={() => setVinculando(null)}
          onLinked={() => {
            setVinculando(null);
            lista.refresh();
          }}
        />
      )}

      {vinculandoTarefa && (
        <LinkTaskModal
          pr={vinculandoTarefa}
          onClose={() => setVinculandoTarefa(null)}
          onLinked={() => {
            setVinculandoTarefa(null);
            lista.refresh();
          }}
        />
      )}

      {criandoTarefa && (
        <CreateTaskFromPullRequestModal
          pr={criandoTarefa}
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
