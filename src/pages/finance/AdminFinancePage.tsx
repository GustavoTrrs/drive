import {
  BarChart3,
  BellRing,
  FilePen,
  FileText,
  FolderOpen,
  HandCoins,
  Milestone,
  PiggyBank,
  Receipt,
  Server,
  Users,
} from "lucide-react";
import {
  FeatureAnnouncementPage,
  type AnnouncedFeature,
  type AvailableShortcut,
} from "@/components/admin/FeatureAnnouncementPage";
import { useAuth } from "@/contexts/AuthContext";

const features: AnnouncedFeature[] = [
  {
    icon: Receipt,
    title: "Recibos",
    description:
      "Emita recibos com numeração sequencial, sem preencher tudo à mão.",
    bullets: [
      "Numeração automática por ano (2026-0001, 2026-0002...)",
      "Recibo pronto para baixar em PDF",
      "Histórico por pagador e por serviço",
    ],
  },
  {
    icon: Milestone,
    title: "Faturamento de projetos",
    description:
      "Parcelas por projeto ou por marco de entrega, sem cobrança esquecida.",
    bullets: [
      "Parcelas por projeto ou por marco de entrega",
      "Cobrança gerada automaticamente na data",
      "Integração com os projetos fechados",
    ],
  },
  {
    icon: Users,
    title: "Cobranças",
    description:
      "Cobre tanto quem é da D3TEC quanto clientes externos, no mesmo lugar.",
    bullets: [
      "Pagador membro da D3TEC ou cliente cadastrado",
      "Status pendente, pago e atrasado",
      "Cobrança avulsa ou vinculada a um serviço recorrente",
    ],
  },
  {
    icon: HandCoins,
    title: "Reembolsos e solicitações de gasto",
    description:
      "Pedido do membro com comprovante, aprovação e pagamento registrados.",
    bullets: [
      "Solicitação com comprovante anexo",
      "Aprovação do diretor do Financeiro",
      "Status: solicitado, aprovado, pago e recusado",
    ],
  },
  {
    icon: PiggyBank,
    title: "Orçamento por diretoria",
    description: "Teto de gasto por diretoria, com aviso antes de estourar.",
    bullets: [
      "Limite mensal por diretoria",
      "Alerta em 80% e ao estourar",
      "Pedido de excedente com justificativa",
    ],
  },
  {
    icon: FileText,
    title: "Notas fiscais",
    description:
      "A nota do mês vinculada à cobrança, sem arquivo perdido na conversa.",
    bullets: [
      "Anexar ou registrar a nota fiscal",
      "Vínculo com a cobrança correspondente",
      "Pendências de nota do mês",
    ],
  },
  {
    icon: FilePen,
    title: "Contratos",
    description:
      "As informações do contrato cadastradas, não só o PDF perdido na pasta.",
    bullets: [
      "Cliente, objeto, valor e vigência",
      "Reajuste, renovação e aviso de vencimento",
      "Vínculo com cobranças, notas fiscais e o arquivo em Arquivos",
    ],
  },
  {
    icon: BellRing,
    title: "Lembretes automáticos",
    description:
      "O sistema avisa antes e no dia do vencimento, sem depender de planilha.",
    bullets: [
      "Aviso por e-mail para o Financeiro e para o pagador",
      "Antecedência configurável (ex.: 5 dias antes)",
      "Histórico de lembretes enviados",
    ],
  },
  {
    icon: BarChart3,
    title: "Relatórios",
    description:
      "Uma visão rápida do mês para decidir com número, não com achismo.",
    bullets: [
      "Total a pagar e a receber no mês",
      "Cobranças em atraso e inadimplência",
      "Evolução mensal por diretoria e por cliente",
    ],
  },
];

const availableShortcuts: AvailableShortcut[] = [
  {
    icon: Server,
    title: "Serviços e despesas",
    description: (
      <>
        Cadastre as contas fixas da D3TEC, como <strong>VPS</strong>, domínios e
        softwares, gere as despesas de cada mês e acompanhe os pagamentos.
      </>
    ),
    to: "/admin/despesas",
    cta: "Abrir serviços e despesas",
  },
  {
    icon: FolderOpen,
    title: "Documentos do Financeiro",
    description: (
      <>
        A pasta <strong>Financeiro</strong> já existe em Arquivos, com subpastas
        para <strong>Contratos</strong>, <strong>Modelos de contratos</strong> e{" "}
        <strong>Modelos de documentos</strong>.
      </>
    ),
    to: "/admin/arquivos?raiz=FINANCEIRO_ROOT",
    cta: "Abrir documentos",
  },
];

export default function AdminFinancePage() {
  const { hasPermission } = useAuth();
  const available = availableShortcuts.filter((item) => {
    if (item.to === "/admin/despesas") {
      return hasPermission("EXPENSES_VIEW");
    }
    return !item.to.includes("?raiz=") || hasPermission("CONTRACTS_VIEW");
  });

  return (
    <FeatureAnnouncementPage
      title="Financeiro"
      subtitle="Estamos preparando a área financeira da D3TEC: recibos, faturamento de projetos, cobranças, reembolsos, orçamento, notas fiscais, contratos e lembretes automáticos. Esta página reúne o que vem por aí e o que já dá para usar hoje."
      features={features}
      available={available}
      note="A ordem e o prazo das entregas podem mudar conforme a necessidade da diretoria. Sugestões para o Financeiro? Fale com a diretoria responsável."
    />
  );
}
