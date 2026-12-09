import axios from "axios";
import {
  SESSION_EXPIRED_EVENT,
  toAppErrorDetails,
  type AppErrorDetails,
} from "@/lib/appError";
import { getTokenExpiresAt } from "@/utils/jwt";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/v1";
const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

/** Endpoint de renovação da sessão (POST /api/v1/refresh no backend). */
const REFRESH_ENDPOINT = "/refresh";
const REFRESH_LOCK_NAME = "d3tec-auth-refresh";
/** Um access token com menos que isso de vida restante é tratado como vencido. */
const TOKEN_MIN_REMAINING_MS = 10_000;

export const http = axios.create({ baseURL: API_BASE_URL });

export function fileUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  if (path.startsWith("/files/") || path.startsWith("/api/files/")) {
    return API_BASE_URL + path;
  }
  if (path.startsWith("/")) return API_ORIGIN + path;
  return API_ORIGIN + "/" + path;
}

export function getToken(): string | null {
  return localStorage.getItem("access_token");
}

export function setToken(token: string): void {
  localStorage.setItem("access_token", token);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem("refresh_token");
}

/**
 * Salva os tokens recebidos. Valores vazios/undefined são ignorados para nunca
 * gravar a string "undefined" (ex.: login que exige MFA não devolve token).
 */
export function setTokens(access?: string | null, refresh?: string | null): void {
  if (access) localStorage.setItem("access_token", access);
  if (refresh) localStorage.setItem("refresh_token", refresh);
}

export function clearTokens(): void {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

function createRequestId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (!config.headers["X-Client-Request-Id"]) {
    config.headers["X-Client-Request-Id"] = createRequestId();
  }
  return config;
});

const AUTH_ENDPOINTS_WITHOUT_REFRESH = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/mfa",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  "/auth/resend-verification",
  "/auth/invite",
];

function shouldSkipRefresh(url?: string) {
  if (!url) return false;
  return AUTH_ENDPOINTS_WITHOUT_REFRESH.some((endpoint) => url.includes(endpoint));
}

export function notifySessionExpired(details: AppErrorDetails) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AppErrorDetails>(SESSION_EXPIRED_EVENT, { detail: details })
  );
}

/** O servidor recusou o refresh token (ou não há refresh token): a sessão acabou de verdade. */
export class RefreshRejectedError extends Error {}

/**
 * true  -> refresh token inválido/expirado/revogado: precisa logar de novo.
 * false -> falha transitória (rede, 5xx...): a sessão continua válida, só não deu para renovar agora.
 */
export function isRefreshRejected(error: unknown): boolean {
  if (error instanceof RefreshRejectedError) return true;
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    return status === 400 || status === 401 || status === 403;
  }
  return false;
}

/** Encerra a sessão local e avisa a aplicação para redirecionar ao login. */
export function expireSession(cause?: unknown) {
  const message = "Sua sessão expirou. Entre novamente para continuar.";
  clearTokens();
  notifySessionExpired({
    ...toAppErrorDetails(cause, message),
    status: 401,
    code: "SESSION_EXPIRED",
    message,
  });
}

type RefreshResponse = {
  token?: string;
  accessToken?: string;
  acessToken?: string;
  refreshToken?: string;
};

function isUsable(token: string): boolean {
  const expiresAt = getTokenExpiresAt(token);
  // Sem `exp` não dá para saber; assume que serve (o 401 seguinte dispara novo refresh).
  return expiresAt === null || expiresAt - Date.now() > TOKEN_MIN_REMAINING_MS;
}

async function requestNewTokens(staleToken: string | null): Promise<string> {
  // Outra aba pode ter renovado enquanto esperávamos o lock: reaproveita o token novo.
  const current = getToken();
  if (current && current !== staleToken && isUsable(current)) return current;

  const refresh = getRefreshToken();
  if (!refresh) throw new RefreshRejectedError("Refresh token ausente");

  try {
    const { data } = await axios.post<RefreshResponse>(
      `${API_BASE_URL}${REFRESH_ENDPOINT}`,
      { refreshToken: refresh }
    );
    const accessToken = data.token ?? data.accessToken ?? data.acessToken;
    if (!accessToken) {
      throw new RefreshRejectedError("Resposta de refresh sem access token");
    }
    // Se o backend rotaciona o refresh token, guarda o novo; senão mantém o atual.
    setTokens(accessToken, data.refreshToken ?? refresh);
    return accessToken;
  } catch (error) {
    // Outra aba (sem suporte a Web Locks) pode ter rotacionado o refresh token no meio do caminho.
    const latest = getRefreshToken();
    if (isRefreshRejected(error) && latest && latest !== refresh) {
      return requestNewTokens(staleToken);
    }
    throw error;
  }
}

let refreshInFlight: Promise<string> | null = null;

/**
 * Renova o access token usando o refresh token.
 * - Chamadas simultâneas na mesma aba compartilham uma única requisição.
 * - Entre abas, o Web Locks API serializa o refresh (evita usar o mesmo refresh token duas vezes).
 */
export function refreshAccessToken(
  staleToken: string | null = getToken()
): Promise<string> {
  if (!refreshInFlight) {
    const run = () => requestNewTokens(staleToken);
    const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
    refreshInFlight = (locks ? locks.request(REFRESH_LOCK_NAME, run) : run()).finally(
      () => {
        refreshInFlight = null;
      }
    );
  }
  return refreshInFlight;
}

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      shouldSkipRefresh(original.url)
    ) {
      return Promise.reject(error);
    }

    // Requisição enviada sem credencial (visitante): não existe sessão para renovar.
    const sentAuthorization = original.headers?.Authorization as string | undefined;
    const usedToken = sentAuthorization?.replace(/^Bearer\s+/i, "") || null;
    if (!usedToken) return Promise.reject(error);

    original._retry = true;
    try {
      const accessToken = await refreshAccessToken(usedToken);
      original.headers.Authorization = `Bearer ${accessToken}`;
      return http(original);
    } catch (refreshError) {
      if (isRefreshRejected(refreshError)) {
        expireSession(error);
        return Promise.reject(error);
      }
      // Falha de rede/servidor ao renovar: não derruba a sessão, só falha esta requisição.
      return Promise.reject(refreshError);
    }
  }
);
