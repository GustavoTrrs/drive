import { useCallback, useEffect, useState } from "react";
import { toAppErrorDetails } from "@/lib/appError";
import {
  getGithubIssueCounts,
  getGithubIssues,
  type GithubIssue,
  type GithubIssueCounts,
  type GithubIssueStatusFilter,
} from "@/services/github.service";

export type IssueFilters = {
  situacao: GithubIssueStatusFilter | "";
  repo: string;
  diretoriaId?: number | null;
  memberId?: number | null;
  busca: string;
  page: number;
  size?: number;
};

const contagemInicial: GithubIssueCounts = { abertas: 0, fechadas: 0 };

export function useGithubIssues(filters: IssueFilters) {
  const [issues, setIssues] = useState<GithubIssue[]>([]);
  const [counts, setCounts] = useState<GithubIssueCounts>(contagemInicial);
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
    busca,
    page,
    size = 20,
  } = filters;

  useEffect(() => {
    let active = true;

    getGithubIssues({
      situacao,
      repo,
      diretoriaId,
      memberId,
      busca,
      page: page - 1,
      size,
    })
      .then((resposta) => {
        if (!active) return;
        setIssues(resposta.content);
        setTotalPages(resposta.totalPages);
        setTotalElements(resposta.totalElements);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          toAppErrorDetails(err, "Não foi possível carregar as issues.").message
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [situacao, repo, diretoriaId, memberId, busca, page, size, reload]);

  useEffect(() => {
    let active = true;

    getGithubIssueCounts({ repo, diretoriaId, memberId, busca })
      .then((resposta) => {
        if (active) setCounts(resposta);
      })
      .catch(() => {
        if (active) setCounts(contagemInicial);
      });

    return () => {
      active = false;
    };
  }, [repo, diretoriaId, memberId, busca, reload]);

  const refresh = useCallback(() => {
    setLoading(true);
    setReload((valor) => valor + 1);
  }, []);

  return {
    issues,
    counts,
    totalPages,
    totalElements,
    loading,
    error,
    refresh,
  };
}
