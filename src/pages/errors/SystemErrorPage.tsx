import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  OctagonAlert,
  RefreshCw,
  ServerCrash,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import {
  codeForStatus,
  codeLabel,
  errorVariant,
  type AppErrorDetails,
} from "@/lib/appError";
import { useAuth } from "@/contexts/AuthContext";
import { ErrorStatePage } from "./ErrorStatePage";
import { Seo } from "@/components/seo/Seo";
import { pageTitle } from "@/lib/seo";

type VariantConfig = {
  icon: LucideIcon;
  tone: "danger" | "warning" | "info" | "neutral";
  eyebrow: string;
  title: string;
  description: string;
};

const variants: Record<string, VariantConfig> = {
  network: {
    icon: WifiOff,
    tone: "warning",
    eyebrow: "Falha de conexão",
    title: "Não foi possível conectar ao servidor",
    description:
      "O painel não conseguiu falar com a API. Verifique sua internet e tente novamente. Sua sessão não foi encerrada.",
  },
  server: {
    icon: ServerCrash,
    tone: "danger",
    eyebrow: "Erro no servidor",
    title: "O servidor encontrou um problema",
    description:
      "A operação não pôde ser concluída por um erro interno. Tente novamente em instantes. Se persistir, fale com o suporte informando o código abaixo.",
  },
  "session-expired": {
    icon: OctagonAlert,
    tone: "warning",
    eyebrow: "Sessão encerrada",
    title: "Sua sessão expirou",
    description:
      "Sua autenticação não é mais válida. Entre novamente para continuar usando o painel.",
  },
  "access-denied": {
    icon: OctagonAlert,
    tone: "warning",
    eyebrow: "Acesso negado",
    title: "Você não tem permissão para esta ação",
    description:
      "Sua diretoria não possui a permissão necessária. Se precisar desse acesso, fale com um administrador.",
  },
  "not-found": {
    icon: OctagonAlert,
    tone: "neutral",
    eyebrow: "Não encontrado",
    title: "Conteúdo não encontrado",
    description:
      "O recurso solicitado não existe ou foi removido. Volte ao painel e tente novamente.",
  },
  client: {
    icon: OctagonAlert,
    tone: "warning",
    eyebrow: "Não foi possível concluir",
    title: "A operação não foi concluída",
    description:
      "A solicitação foi recusada. Confira os dados e tente novamente. Se o problema continuar, fale com o suporte informando o código abaixo.",
  },
};

function numberFrom(value: string | null) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function detailsFromLocation(location: ReturnType<typeof useLocation>) {
  const fromState = (location.state as { details?: AppErrorDetails } | null)
    ?.details;
  if (fromState) return fromState;

  const search = new URLSearchParams(location.search);
  const hasQuery = ["status", "code", "message", "requestId"].some((key) =>
    search.has(key)
  );
  if (!hasQuery) return null;

  const status = numberFrom(search.get("status"));
  return {
    status,
    code: search.get("code") ?? codeForStatus(status),
    message:
      search.get("message") ??
      "Não foi possível concluir a operação solicitada.",
    requestId: search.get("requestId") ?? undefined,
    path: search.get("path") ?? undefined,
    timestamp: search.get("timestamp") ?? undefined,
  } satisfies AppErrorDetails;
}

export default function SystemErrorPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { fetchUser, sessionExpired } = useAuth();
  const [retrying, setRetrying] = useState(false);
  const fromState = (location.state as { from?: string } | null)?.from;
  const fromQuery = new URLSearchParams(location.search).get("from") ?? undefined;
  const retryPath = fromState ?? fromQuery;

  useEffect(() => {
    if (!sessionExpired) return;
    navigate("/admin/sessao-expirada", {
      replace: true,
      state: { details: sessionExpired },
    });
  }, [sessionExpired, navigate]);

  const parsedDetails = detailsFromLocation(location);
  const details =
    parsedDetails ??
    ({
      code: "CLIENT_RUNTIME_ERROR",
      message: "A tela não pôde ser carregada corretamente.",
    } satisfies AppErrorDetails);

  const variant = parsedDetails ? errorVariant(details) : "client";
  const config = variants[variant] ?? variants.client;
  const isSession = variant === "session-expired";

  async function retry() {
    if (retrying) return;
    setRetrying(true);
    try {
      const recovered = await fetchUser();
      if (!recovered) return;
      navigate(retryPath && retryPath !== "/admin/erro" ? retryPath : "/admin/home");
    } finally {
      setRetrying(false);
    }
  }

  return (
    <>
      <Seo title={pageTitle("Erro no sistema")} noindex />
      <ErrorStatePage
        icon={config.icon}
      tone={config.tone}
      eyebrow={config.eyebrow}
      title={config.title}
      description={config.description}
      code={codeLabel(details)}
      referenceId={details.requestId}
      actions={[
        isSession
          ? { label: "Entrar novamente", to: "/admin", icon: Home }
          : {
              label: retrying ? "Tentando..." : "Tentar novamente",
              onClick: retry,
              icon: RefreshCw,
            },
        { label: "Voltar ao dashboard", to: "/admin/home", icon: ArrowLeft, variant: "secondary" },
      ]}
      footnote="Se precisar de ajuda, informe o código acima para a equipe de suporte."
      />
    </>
  );
}
