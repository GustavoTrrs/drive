import {
  Activity,
  Award,
  CalendarClock,
  FolderCog,
  FolderOpen,
  MessageSquareWarning,
  TrendingUp,
  UserPlus,
  UserSearch,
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
    icon: UserSearch,
    title: "Recrutamento e seleção",
    description:
      "Do anúncio da vaga até a escolha, com histórico de cada etapa.",
    bullets: [
      "Divulgação da vaga e inscrições por diretoria",
      "Triagem e agenda de entrevistas",
      "Histórico de candidatos e resultado do processo",
    ],
  },
  {
    icon: UserPlus,
    title: "Onboarding e offboarding",
    description:
      "Entrada e saída de membros com checklist, sem depender de memória.",
    bullets: [
      "Checklist de entrada: termo, acessos e apresentação",
      "Checklist de saída: devolução de acessos e entrevista",
      "Histórico de quem entrou e saiu em cada diretoria",
    ],
  },
  {
    icon: Award,
    title: "Certificados e capacitações",
    description:
      "Reconheça quem participou e guarde o histórico de cada membro.",
    bullets: [
      "Emissão de certificados de participação",
      "Histórico de capacitações por membro",
      "Validação do certificado por código",
    ],
  },
  {
    icon: Activity,
    title: "Medir a produtividade",
    description:
      "Números claros de entrega por membro e por diretoria, sem achismo.",
    bullets: [
      "Entregas por membro e por diretoria",
      "Prazos cumpridos e atrasados, puxando das Tarefas",
      "Carga de trabalho e gargalos por período",
    ],
  },
  {
    icon: TrendingUp,
    title: "Manter a produtividade",
    description:
      "Acompanhamento contínuo para o ritmo do time não cair.",
    bullets: [
      "Metas e rituais de acompanhamento",
      "Alertas de sobrecarga e de ociosidade",
      "Evolução do time ao longo dos ciclos",
    ],
  },
  {
    icon: FolderCog,
    title: "Organizar documentos",
    description:
      "Documentos de pessoas com categoria, validade e histórico.",
    bullets: [
      "Categorias por tipo: termo, contrato, avaliação",
      "Prazos de validade e aviso de renovação",
      "Histórico e versões por membro",
    ],
  },
  {
    icon: MessageSquareWarning,
    title: "Ouvidoria D3TEC",
    description:
      "Canal seguro para relatos, sugestões e desconfortos da equipe.",
    bullets: [
      "Relatos e sugestões, com opção anônima",
      "Triagem, responsável e acompanhamento dos casos",
      "Sigilo e histórico das tratativas",
    ],
  },
  {
    icon: CalendarClock,
    title: "Datas e lembretes",
    description:
      "Aniversários, tempo de casa e datas importantes sem planilha.",
    bullets: [
      "Aniversários e tempo de casa",
      "Avisos automáticos para a diretoria",
      "Agenda única de datas da equipe",
    ],
  },
];

const availableShortcuts: AvailableShortcut[] = [
  {
    icon: FolderOpen,
    title: "Documentos de pessoas",
    description: (
      <>
        A pasta <strong>Gestão de Pessoas</strong> já existe em Arquivos, com{" "}
        <strong>Modelos</strong> para os documentos e processos da diretoria.
      </>
    ),
    to: "/admin/arquivos?raiz=PEOPLE_ROOT",
    cta: "Abrir documentos",
  },
  {
    icon: Users,
    title: "Membros e diretorias",
    description: (
      <>
        Cadastro da equipe, papéis de <strong>membro</strong> e{" "}
        <strong>diretor</strong> e a matriz de acesso às pastas já funcionam.
      </>
    ),
    to: "/admin/diretorias",
    cta: "Ver diretorias",
  },
];

export default function AdminPeoplePage() {
  const { hasPermission } = useAuth();
  const available = availableShortcuts.filter(
    (item) => !item.to.includes("?raiz=") || hasPermission("PEOPLE_DOCS_VIEW")
  );

  return (
    <FeatureAnnouncementPage
      title="Gestão de Pessoas"
      subtitle="Estamos preparando a área de pessoas da D3TEC: do processo seletivo à produtividade do time, certificados, documentos e ouvidoria. Veja o que vem por aí e o que já funciona hoje."
      features={features}
      available={available}
      note="A ordem e o prazo das entregas podem mudar conforme a necessidade da diretoria. Sugestões para a Gestão de Pessoas? Fale com a diretoria responsável."
    />
  );
}
