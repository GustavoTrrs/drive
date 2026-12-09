import type { AxiosError } from "axios";

export type AppErrorDetails = {
  status?: number;
  code: string;
  message: string;
  requestId?: string;
  path?: string;
  timestamp?: string;
};

type ApiErrorPayload = {
  code?: string;
  message?: string;
  error?: string;
  path?: string;
  timestamp?: string;
};

type HeadersLike = {
  get?: (name: string) => unknown;
  [key: string]: unknown;
};

export const SESSION_EXPIRED_EVENT = "auth:session-expired";

const codesByStatus: Record<number, string> = {
  400: "VALIDATION_ERROR",
  401: "SESSION_EXPIRED",
  403: "ACCESS_DENIED",
  404: "NOT_FOUND",
  405: "METHOD_NOT_ALLOWED",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  422: "UNPROCESSABLE_ENTITY",
  429: "RATE_LIMITED",
  500: "INTERNAL_SERVER_ERROR",
  502: "BAD_GATEWAY",
  503: "SERVICE_UNAVAILABLE",
  504: "GATEWAY_TIMEOUT",
};

export function codeForStatus(status?: number) {
  if (!status) return "NETWORK_ERROR";
  return codesByStatus[status] ?? `HTTP_${status}`;
}

function readHeader(headers: HeadersLike | undefined, name: string) {
  if (!headers) return undefined;
  if (typeof headers.get === "function") {
    const value = headers.get(name);
    if (typeof value === "string" && value) return value;
  }
  const value = headers[name] ?? headers[name.toLowerCase()];
  return typeof value === "string" && value ? value : undefined;
}

export function toAppErrorDetails(
  error: unknown,
  fallbackMessage: string
): AppErrorDetails {
  const axiosError = error as AxiosError<ApiErrorPayload>;
  const response = axiosError?.response;
  const data = response?.data;
  const status = response?.status;

  return {
    status,
    code: data?.code ?? codeForStatus(status),
    message: data?.message || data?.error || fallbackMessage,
    requestId: readHeader(response?.headers as HeadersLike | undefined, "x-client-request-id"),
    path: data?.path ?? axiosError?.config?.url,
    timestamp: data?.timestamp,
  };
}

export function codeLabel(details?: AppErrorDetails | null) {
  if (!details) return "NETWORK_ERROR";
  return details.status
    ? `HTTP ${details.status} · ${details.code}`
    : details.code;
}

export function errorVariant(
  details?: AppErrorDetails | null
):
  | "session-expired"
  | "access-denied"
  | "not-found"
  | "network"
  | "server"
  | "client" {
  if (!details) return "network";
  if (details.status === 401) return "session-expired";
  if (details.status === 403) return "access-denied";
  if (details.status === 404) return "not-found";
  if (details.status && details.status >= 500) return "server";
  if (!details.status) return "network";
  return "client";
}
