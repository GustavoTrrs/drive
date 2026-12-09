import {
  Activity,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CircleDot,
  ClipboardCheck,
  ClipboardList,
  FileText,
  FolderKanban,
  FolderOpen,
  GitBranch,
  GitPullRequest,
  HeartHandshake,
  Images,
  LayoutDashboard,
  Mail,
  Network,
  Newspaper,
  Receipt,
  Repeat,
  ScrollText,
  Server,
  Shield,
  SlidersHorizontal,
  Star,
  Trophy,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type AdminNavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  permission?: string;
  permissions?: string[];
  requiresProjetos?: boolean;
  keywords?: string[];
  /** Aparece no breadcrumb/título, mas não na navegação lateral. */
  hidden?: boolean;
  /** Item da navegação lateral que deve ficar ativo. */
  parentTo?: string;
};

export type AdminNavGroup = {
  label: string;
  items: AdminNavItem[];
};

export const adminNavGroups: AdminNavGroup[] = [
  {
    label: "Visão geral",
    items: [
      {
        to: "/admin/home",
        label: "Dashboard",
        icon: LayoutDashboard,
        permission: "DASHBOARD_VIEW",
        keywords: ["inicio", "home", "painel", "resumo"],
      },
      {
        to: "/admin/perfil",
        label: "Meu perfil",
        icon: UserRound,
        keywords: ["perfil", "conta", "usuario", "dados"],
      },
    ],
  },
  {
    label: "Trabalho",
    items: [
      {
        to: "/admin/projetos",
        label: "Projetos",
        icon: FolderKanban,
        permission: "PROJECTS_VIEW",
        keywords: ["projeto", "entregas", "clientes"],
      },
      {
        to: "/admin/tasks",
        label: "Tarefas da Empresa",
        icon: ClipboardList,
        permission: "TASKS_VIEW",
        keywords: ["tarefa", "empresa", "kanban", "quadro", "demandas", "fixas"],
      },
      {
        to: "/admin/tasks/projetos",
        label: "Tarefas de Projetos",
        icon: GitBranch,
        permission: "TASKS_VIEW",
        requiresProjetos: true,
        keywords: ["tarefa", "projetos", "github", "issues", "repositorios"],
      },
      {
        to: "/admin/tasks/issues",
        label: "Issues do GitHub",
        icon: CircleDot,
        permission: "TASKS_VIEW",
        requiresProjetos: true,
        keywords: ["issue", "issues", "github", "projetos"],
        hidden: true,
        parentTo: "/admin/tasks/projetos",
      },
      {
        to: "/admin/tasks/pull-requests",
        label: "Pull requests",
        icon: GitPullRequest,
        permission: "TASKS_VIEW",
        requiresProjetos: true,
        keywords: ["pull request", "pull requests", "pr", "github", "projetos"],
        hidden: true,
        parentTo: "/admin/tasks/projetos",
      },
      {
        to: "/admin/tasks/fixas",
        label: "Tarefas fixas",
        icon: Repeat,
        permission: "TASKS_VIEW",
        keywords: ["tarefa", "fixa", "fixas", "recorrente", "empresa"],
        hidden: true,
        parentTo: "/admin/tasks",
      },
      {
        to: "/admin/tasks/minhas",
        label: "Minhas tarefas",
        icon: ClipboardCheck,
        keywords: ["minhas", "tarefas", "pessoal", "atribuidas"],
      },
      {
        to: "/admin/github/times",
        label: "Times do GitHub",
        icon: Users,
        permission: "GITHUB_VIEW",
        keywords: ["github", "times", "repositorios", "acessos", "equipes"],
      },
      {
        to: "/admin/infra/servidores",
        label: "Infraestrutura",
        icon: Server,
        permission: "SERVERS_VIEW",
        keywords: ["servidores", "infra", "vps", "deploy", "backups"],
      },
    ],
  },
  {
    label: "Equipe",
    items: [
      {
        to: "/admin/members",
        label: "Membros",
        icon: Users,
        permission: "MEMBERS_VIEW",
        keywords: ["equipe", "membro", "pessoas", "membros"],
      },
      {
        to: "/admin/diretorias",
        label: "Diretorias",
        icon: Network,
        permission: "DIRECTORATES_VIEW",
        keywords: ["diretoria", "diretorias"],
      },
      {
        to: "/admin/produtividade",
        label: "Produtividade",
        icon: Activity,
        permission: "PRODUCTIVITY_VIEW",
        keywords: ["produtividade", "desempenho", "metricas"],
      },
      {
        to: "/admin/gestao-de-pessoas",
        label: "Gestão de Pessoas",
        icon: HeartHandshake,
        keywords: ["pessoas", "rh", "gestao", "colaboradores"],
      },
      {
        to: "/admin/arquivos?raiz=PEOPLE_ROOT",
        label: "Documentos de pessoas",
        icon: FolderOpen,
        permission: "PEOPLE_DOCS_VIEW",
        keywords: ["documentos", "pessoas", "arquivos", "rh"],
      },
    ],
  },
  {
    label: "Conteúdo",
    items: [
      {
        to: "/admin/blog",
        label: "Blog",
        icon: Newspaper,
        permission: "POSTS_VIEW",
        keywords: ["blog", "posts", "noticias", "publicacoes"],
      },
      {
        to: "/admin/cases",
        label: "Cases de sucesso",
        icon: Star,
        permission: "CASES_VIEW",
        keywords: ["cases", "portfolio", "projetos", "sucesso"],
      },
      {
        to: "/admin/services",
        label: "Serviços",
        icon: Briefcase,
        permission: "SERVICES_VIEW",
        keywords: ["servicos", "solucoes", "ofertas"],
      },
      {
        to: "/admin/partners",
        label: "Parceiros",
        icon: Building2,
        permission: "PARTNERS_VIEW",
        keywords: ["parceiros", "empresas", "logos"],
      },
      {
        to: "/admin/indicadores",
        label: "Indicadores",
        icon: BarChart3,
        permission: "INDICATORS_VIEW",
        keywords: ["indicadores", "metricas", "numeros"],
      },
      {
        to: "/admin/galeria",
        label: "Galeria",
        icon: Images,
        permission: "GALLERY_VIEW",
        keywords: ["galeria", "fotos", "imagens"],
      },
      {
        to: "/admin/arquivos",
        label: "Arquivos",
        icon: FolderOpen,
        permissions: ["FILES_VIEW", "PEOPLE_DOCS_VIEW", "DOCUMENTS_VIEW"],
        keywords: ["arquivos", "documentos", "uploads"],
      },
      {
        to: "/admin/contacts",
        label: "Contatos",
        icon: Mail,
        permission: "CONTACTS_VIEW",
        keywords: ["contatos", "mensagens", "email", "formulario"],
      },
    ],
  },
  {
    label: "Financeiro",
    items: [
      {
        to: "/admin/financeiro",
        label: "Visão geral",
        icon: Wallet,
        keywords: ["financeiro", "visao", "resumo", "caixa"],
      },
      {
        to: "/admin/clientes",
        label: "Clientes",
        icon: Building2,
        permission: "CLIENTS_VIEW",
        keywords: ["clientes", "comercial", "contratantes"],
      },
      {
        to: "/admin/contratos",
        label: "Contratos",
        icon: FileText,
        permission: "CONTRACTS_VIEW",
        keywords: ["contratos", "contratacao"],
      },
      {
        to: "/admin/faturas",
        label: "Faturas",
        icon: Receipt,
        permission: "CONTRACTS_VIEW",
        keywords: ["faturas", "pagamentos", "cobrancas", "boletos"],
      },
      {
        to: "/admin/despesas",
        label: "Serviços e despesas",
        icon: Server,
        permission: "EXPENSES_VIEW",
        keywords: ["despesas", "contas", "custos", "servicos"],
      },
      {
        to: "/admin/arquivos?raiz=FINANCEIRO_ROOT",
        label: "Documentos financeiros",
        icon: FolderOpen,
        permission: "CONTRACTS_VIEW",
        keywords: ["documentos", "financeiro", "arquivos", "notas"],
      },
    ],
  },
  {
    label: "Gamificação",
    items: [
      {
        to: "/admin/gamificacao/lancamentos",
        label: "Lançamentos e Ciclos",
        icon: Award,
        permission: "GAMIFICATION_VIEW",
        keywords: ["gamificacao", "lancamentos", "ciclos", "pontos"],
      },
      {
        to: "/admin/gamificacao/resultados",
        label: "Resultados e Ranking",
        icon: Trophy,
        permission: "GAMIFICATION_VIEW",
        keywords: ["gamificacao", "resultados", "ranking", "premiacao"],
      },
      {
        to: "/admin/gamificacao/parametros",
        label: "Parâmetros",
        icon: SlidersHorizontal,
        permission: "GAMIFICATION_CRITERIA_MANAGE",
        keywords: ["gamificacao", "parametros", "criterios", "configuracao"],
      },
      {
        to: "/admin/gamificacao/minha-pontuacao",
        label: "Minha Pontuação",
        icon: Star,
        keywords: ["gamificacao", "pontuacao", "minha", "pontos"],
      },
    ],
  },
  {
    label: "Sistema",
    items: [
      {
        to: "/admin/users",
        label: "Usuários",
        icon: Shield,
        permission: "USERS_VIEW",
        keywords: ["usuarios", "acessos", "permissoes", "login"],
      },
      {
        to: "/admin/auditoria",
        label: "Logs de auditoria",
        icon: ScrollText,
        permission: "AUDIT_VIEW",
        keywords: ["auditoria", "logs", "historico", "registros"],
      },
    ],
  },
];

export type AdminNavSearchResult = {
  item: AdminNavItem;
  group: string;
  score: number;
};

export const adminNavItemIndex = new Map<string, { item: AdminNavItem; group: string }>(
  adminNavGroups.flatMap((group) =>
    group.items.map((item) => [item.to, { item, group: group.label }] as const)
  )
);

export function canSeeNavItem(
  hasPermission: (permission: string) => boolean,
  item: AdminNavItem,
  canAccessProjetos = false
) {
  if (item.requiresProjetos && !canAccessProjetos) {
    return false;
  }
  if (item.permissions) {
    return item.permissions.some(hasPermission);
  }
  return !item.permission || hasPermission(item.permission);
}

export function visibleNavGroups(
  hasPermission: (permission: string) => boolean,
  canAccessProjetos = false
): AdminNavGroup[] {
  return adminNavGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.hidden && canSeeNavItem(hasPermission, item, canAccessProjetos)
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function normalizeNavText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function searchTokens(term: string) {
  return normalizeNavText(term).split(/\s+/).filter(Boolean);
}

export function searchAdminNav(
  term: string,
  hasPermission: (permission: string) => boolean,
  canAccessProjetos = false
): AdminNavSearchResult[] {
  const tokens = searchTokens(term);
  if (tokens.length === 0) return [];

  const results: AdminNavSearchResult[] = [];

  for (const group of adminNavGroups) {
    const normalizedGroup = normalizeNavText(group.label);

    for (const item of group.items) {
      if (item.hidden) continue;
      if (!canSeeNavItem(hasPermission, item, canAccessProjetos)) continue;

      const normalizedLabel = normalizeNavText(item.label);
      const normalizedKeywords = normalizeNavText((item.keywords ?? []).join(" "));
      const haystack = `${normalizedLabel} ${normalizedGroup} ${normalizedKeywords}`;

      if (!tokens.every((token) => haystack.includes(token))) continue;

      let score = 0;
      for (const token of tokens) {
        if (normalizedLabel === token) {
          score += 0;
        } else if (normalizedLabel.startsWith(token)) {
          score += 1;
        } else if (normalizedLabel.includes(token)) {
          score += 2;
        } else if (normalizedKeywords.includes(token)) {
          score += 3;
        } else {
          score += 5;
        }
      }

      results.push({ item, group: group.label, score });
    }
  }

  return results.sort(
    (a, b) =>
      a.score - b.score || a.item.label.localeCompare(b.item.label, "pt-BR")
  );
}

export function splitNavMatch(
  label: string,
  term: string
): [string, string, string] | null {
  const tokens = searchTokens(term);
  if (tokens.length === 0) return null;

  const normalizedLabel = normalizeNavText(label);
  let index = -1;
  let length = 0;

  for (const token of tokens) {
    const found = normalizedLabel.indexOf(token);
    if (found >= 0) {
      index = found;
      length = token.length;
      break;
    }
  }

  if (index < 0) return null;
  return [label.slice(0, index), label.slice(index, index + length), label.slice(index + length)];
}

function navPathScore(item: AdminNavItem, pathname: string, search: string) {
  if (item.to.startsWith("/admin/arquivos")) {
    if (pathname !== "/admin/arquivos") return 0;
    const scope = new URLSearchParams(search).get("raiz");
    if (item.to.includes("raiz=PEOPLE_ROOT")) {
      return scope === "PEOPLE_ROOT" ? 1100 + item.to.length : 0;
    }
    if (item.to.includes("raiz=FINANCEIRO_ROOT")) {
      return scope === "FINANCEIRO_ROOT" ? 1100 + item.to.length : 0;
    }
    return !scope ? 1000 + item.to.length : 0;
  }

  const base = item.to.split("?")[0];
  if (pathname === base) return 1000 + base.length;
  if (pathname.startsWith(`${base}/`)) return base.length;
  return 0;
}

export function findActiveNavItem(
  pathname: string,
  search: string
): { item: AdminNavItem; group: string } | null {
  if (pathname === "/admin/tasks/new") {
    const tipo = new URLSearchParams(search).get("tipo");
    const target =
      tipo === "PROJETOS" ? "/admin/tasks/projetos" : "/admin/tasks";
    const entry = adminNavItemIndex.get(target);
    if (entry) return entry;
  }

  if (/^\/admin\/tasks\/\d+\/edit$/.test(pathname)) {
    return {
      item: {
        to: pathname,
        label: "Editar tarefa",
        icon: ClipboardList,
        keywords: ["tarefa", "editar"],
        hidden: true,
      },
      group: "Trabalho",
    };
  }

  let best: { item: AdminNavItem; group: string; score: number } | null = null;

  for (const group of adminNavGroups) {
    for (const item of group.items) {
      const score = navPathScore(item, pathname, search);
      if (score > 0 && (!best || score > best.score)) {
        best = { item, group: group.label, score };
      }
    }
  }

  return best ? { item: best.item, group: best.group } : null;
}

const RECENT_PAGES_KEY = "d3tec:admin:recent-pages";
const MAX_RECENT_PAGES = 5;

export function readRecentNavPages(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_PAGES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === "string");
  } catch {
    return [];
  }
}

export function recordRecentNavPage(pathname: string, search: string) {
  if (typeof window === "undefined") return;
  const active = findActiveNavItem(pathname, search);
  if (!active) return;

  const next = [
    active.item.to,
    ...readRecentNavPages().filter((to) => to !== active.item.to),
  ].slice(0, MAX_RECENT_PAGES);

  try {
    window.localStorage.setItem(RECENT_PAGES_KEY, JSON.stringify(next));
  } catch {
    // Sem espaço ou storage bloqueado: ignora.
  }
}
