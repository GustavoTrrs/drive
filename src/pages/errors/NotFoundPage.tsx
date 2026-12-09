import { ArrowLeft, Compass } from "lucide-react";
import { ErrorStatePage } from "@/pages/errors/ErrorStatePage";
import { Seo } from "@/components/seo/Seo";
import { pageTitle } from "@/lib/seo";

export default function NotFoundPage() {
  return (
    <>
      <Seo title={pageTitle("Página não encontrada")} noindex />
      <ErrorStatePage
        icon={Compass}
        tone="neutral"
        eyebrow="Página não encontrada"
        title="Esta página não existe"
        description="O endereço acessado não foi encontrado. Ele pode ter sido movido, renomeado ou nunca ter existido."
        code="HTTP 404 · NOT_FOUND"
        footerText="D3TEC"
        actions={[
          { label: "Voltar ao site", to: "/", icon: ArrowLeft },
          {
            label: "Ir para o painel",
            to: "/admin",
            icon: ArrowLeft,
            variant: "secondary",
          },
        ]}
      />
    </>
  );
}
