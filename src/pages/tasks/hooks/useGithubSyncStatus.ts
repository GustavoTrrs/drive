import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getGithubSyncStatus,
  syncGithubPullRequests,
  type GithubSyncResult,
  type GithubSyncStatus,
} from "@/services/github.service";

export function useGithubSyncStatus() {
  const [status, setStatus] = useState<GithubSyncStatus | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    getGithubSyncStatus()
      .then((dados) => {
        if (active) setStatus(dados);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [reload]);

  const refresh = useCallback(() => setReload((valor) => valor + 1), []);

  const syncNow = useCallback(async (): Promise<GithubSyncResult> => {
    setSyncing(true);
    try {
      const resultado = await syncGithubPullRequests();
      setReload((valor) => valor + 1);
      return resultado;
    } finally {
      setSyncing(false);
    }
  }, []);

  const repos = useMemo(
    () => status?.repos.map((item) => item.repo) ?? [],
    [status]
  );

  const ultimaSync = useMemo(() => {
    if (!status) return null;
    const datas = status.repos
      .map((item) => item.sincronizadoEm)
      .filter((valor): valor is string => Boolean(valor))
      .map((valor) => new Date(valor).getTime());
    if (datas.length === 0) return null;
    return new Date(Math.max(...datas));
  }, [status]);

  const erroRepo = status?.repos.find((item) => item.erro)?.erro ?? null;

  return {
    status,
    repos,
    ultimaSync,
    erroRepo,
    syncing,
    refresh,
    syncNow,
  };
}
