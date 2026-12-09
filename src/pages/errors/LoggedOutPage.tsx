import { ArrowLeft, LogIn, LogOut } from "lucide-react";
import { ErrorStatePage } from "./ErrorStatePage";
import { Seo } from "@/components/seo/Seo";
import { pageTitle } from "@/lib/seo";

export default function LoggedOutPage() {
  return (
    <>
      <Seo title={pageTitle("Sessão encerrada")} noindex />
      <ErrorStatePage
        icon={LogOut}
        tone="success"
        eyebrow="Sessão encerrada"
        title="Você saiu com segurança"
        description="Seu acesso ao painel foi encerrado e os tokens desta sessão foram descartados. Você pode entrar novamente quando quiser."
        code="LOGOUT_SUCCESS"
        actions={[
          { label: "Entrar novamente", to: "/admin", icon: LogIn },
          {
            label: "Ir para o site",
            to: "/",
            icon: ArrowLeft,
            variant: "secondary",
          },
        ]}
        footnote="Se você não solicitou esta saída, altere sua senha."
      />
    </>
  );
}
