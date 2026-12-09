import { useCallback, useEffect, useState } from "react";
import { toAppErrorDetails } from "@/lib/appError";
import {
  getGithubPullRequests,
  type GithubLinkFilter,
  type GithubPullRequest,
  type GithubStatusFilter,
  type GithubTaskFilter,
} from "@/services/github.service";

export type PullRequestFilters = {
  situacao: GithubStatusFilter | "";
  repo: string;
  diretoriaId?: number | null;
  memberId?: number | null;
  vinculo: GithubLinkFilter | "";
  tarefa: GithubTaskFilter | "";
  busca: string;
  page: number;
  size?: number;
};

export function usePullRequests(filters: PullRequestFilters) {
  const [pullRequests, setPullRequests] = useState<GithubPullRequest[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  const {
    situacao,
    repo,
    diretoriaId = null,
    memberId = null,
    vinculo,
    tarefa,
    busca,
    page,
    size = 20,
  } = filters;

  useEffect(() => {
    let active = true;

    getGithubPullRequests({
      situacao,
      repo,
      diretoriaId,
      memberId,
      vinculo,
      tarefa,
      busca,
      page: page - 1,
      size,
    })
      .then((resposta) => {
        if (!active) return;
        setPullRequests(resposta.content);
        setTotalPages(resposta.totalPages);
        setTotalElements(resposta.totalElements);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(toAppErrorDetails(err, "Não foi possível carregar as PRs.").message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [situacao, repo, diretoriaId, memberId, vinculo, tarefa, busca, page, size, reload]);

  const refresh = useCallback(() => {
    setLoading(true);
    setReload((valor) => valor + 1);
  }, []);

  return { pullRequests, totalPages, totalElements, loading, error, refresh };
}
