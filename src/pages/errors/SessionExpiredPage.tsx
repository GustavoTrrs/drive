import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, LockKeyhole, LogIn } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { codeLabel, type AppErrorDetails } from "@/lib/appError";
import { ErrorStatePage } from "./ErrorStatePage";
import { Seo } from "@/components/seo/Seo";
import { pageTitle } from "@/lib/seo";

export default function SessionExpiredPage() {
  const { sessionExpired, clearSessionExpired } = useAuth();
  const location = useLocation();
  const fromState = (location.state as { details?: AppErrorDetails } | null)
    ?.details;
  const details = fromState ?? sessionExpired;

  return (
    <>
      <Seo title={pageTitle("Sessão expirada")} noindex />
      <ErrorStatePage
        icon={LockKeyhole}
      tone="warning"
      eyebrow="Sessão encerrada"
      title="Sua sessão expirou"
      description="Por segurança, encerramos sua sessão. Entre novamente para continuar de onde parou — seus dados continuam salvos."
      code={codeLabel(
        details ?? {
          status: 401,
          code: "SESSION_EXPIRED",
          message: "Sua sessão expirou.",
        }
      )}
      referenceId={details?.requestId}
      actions={[
        {
          label: "Entrar novamente",
          to: "/admin",
          icon: LogIn,
          onClick: clearSessionExpired,
        },
        { label: "Voltar ao site", to: "/", icon: ArrowLeft, variant: "secondary" },
      ]}
      footnote="Se isso acontecer com frequência, avise o administrador do sistema."
    >
      <p className="mt-4 text-center text-xs text-brand-950/60 dark:text-white/60">
        Sessão anterior encerrada. Se você não reconhece esta atividade,{" "}
        <Link
          to="/contato"
          className="font-semibold text-brand-blue underline-offset-2 hover:underline dark:text-brand-300"
        >
          fale com a equipe
        </Link>
        .
      </p>
      </ErrorStatePage>
    </>
  );
}
