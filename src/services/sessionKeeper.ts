import {
  expireSession,
  getToken,
  isRefreshRejected,
  refreshAccessToken,
} from "./api";
import { getTokenExpiresAt } from "@/utils/jwt";

/** Renova o access token um pouco antes de ele vencer. */
const REFRESH_MARGIN_MS = 60_000;
const MIN_DELAY_MS = 10_000;
const MAX_DELAY_MS = 30 * 60_000;
const RETRY_DELAY_MS = 30_000;

/** Quanto falta (em ms) para chegar na hora de renovar. null = sem token/exp conhecido. */
function msUntilRefresh(): number | null {
  const token = getToken();
  if (!token) return null;
  const expiresAt = getTokenExpiresAt(token);
  if (expiresAt === null) return null;
  return expiresAt - Date.now() - REFRESH_MARGIN_MS;
}

/**
 * Mantém a sessão viva enquanto o usuário estiver logado: agenda a renovação do
 * access token antes do vencimento e confere de novo quando a aba volta a ficar
 * ativa (timers são pausados em aba em segundo plano / computador suspenso).
 * Retorna a função para parar.
 */
export function startSessionKeeper(): () => void {
  let timer: number | undefined;
  let stopped = false;

  function clear() {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
  }

  function schedule(delay: number) {
    clear();
    if (stopped) return;
    const bounded = Math.min(Math.max(delay, MIN_DELAY_MS), MAX_DELAY_MS);
    timer = window.setTimeout(() => void tick(), bounded);
  }

  function plan() {
    const remaining = msUntilRefresh();
    if (remaining === null) {
      clear();
      return;
    }
    schedule(remaining);
  }

  async function tick() {
    timer = undefined;
    if (stopped) return;

    const remaining = msUntilRefresh();
    if (remaining === null) return;
    if (remaining > 0) {
      plan();
      return;
    }

    try {
      await refreshAccessToken();
    } catch (error) {
      if (stopped) return;
      if (isRefreshRejected(error)) {
        expireSession(error);
        return;
      }
      // Rede/servidor indisponível: mantém a sessão e tenta de novo daqui a pouco.
      schedule(RETRY_DELAY_MS);
      return;
    }
    plan();
  }

  function handleWake() {
    if (document.visibilityState === "hidden") return;
    clear();
    void tick();
  }

  function handleStorage(event: StorageEvent) {
    // Outra aba renovou (ou removeu) os tokens: reprograma com o token atual.
    if (event.key === "access_token" || event.key === null) plan();
  }

  document.addEventListener("visibilitychange", handleWake);
  window.addEventListener("focus", handleWake);
  window.addEventListener("online", handleWake);
  window.addEventListener("storage", handleStorage);
  plan();

  return () => {
    stopped = true;
    clear();
    document.removeEventListener("visibilitychange", handleWake);
    window.removeEventListener("focus", handleWake);
    window.removeEventListener("online", handleWake);
    window.removeEventListener("storage", handleStorage);
  };
}
