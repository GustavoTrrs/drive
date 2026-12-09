import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  ClipboardList,
  Images,
  Mail,
  Network,
  Newspaper,
  Star,
  Users,
} from "lucide-react";
import { http } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { getAllCases, type CaseBackend } from "@/services/cases.service";
import {
  getAllMembers,
  type MemberAdminBackend,
} from "@/services/members.service";
import { getAllPosts, type PostBackend } from "@/services/posts.service";
import { getTasks, type TeamTask } from "@/services/tasks.service";
import { getServices } from "@/services/services.service";
import { getPartners } from "@/services/partners.service";
import { getIndicadores } from "@/services/indicadores.service";
import { DashboardHero } from "@/pages/auth/components/dashboard/DashboardHero";
import { DashboardKpis } from "@/pages/auth/components/dashboard/DashboardKpis";
import { PendingPanel } from "@/pages/auth/components/dashboard/PendingPanel";
import { RecentContent } from "@/pages/auth/components/dashboard/RecentContent";
import { SiteOverview } from "@/pages/auth/components/dashboard/SiteOverview";
import { QuickActions } from "@/pages/auth/components/dashboard/QuickActions";
import {
  emptyDashboardStats,
  type DashboardStats,
} from "@/pages/auth/components/dashboard/types";

export default function AdminHomePage() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <MemberDashboard />;
}

function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState<DashboardStats>(emptyDashboardStats);
  const [posts, setPosts] = useState<PostBackend[]>([]);
  const [cases, setCases] = useState<CaseBackend[]>([]);
  const [members, setMembers] = useState<MemberAdminBackend[]>([]);
  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [siteCounts, setSiteCounts] = useState({
    services: 0,
    partners: 0,
    indicators: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      const results = await Promise.allSettled([
        http.get<DashboardStats>("/admin/dashboard"),
        getAllPosts(0, 4),
        getAllCases(0, 4),
        getServices(),
        getPartners(),
        getIndicadores(),
        isAdmin ? getAllMembers() : Promise.resolve([]),
        isAdmin ? getTasks() : Promise.resolve([]),
      ]);

      if (!active) return;

      const [
        statsResult,
        postsResult,
        casesResult,
        servicesResult,
        partnersResult,
        indicatorsResult,
        membersResult,
        tasksResult,
      ] = results;

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value.data);
      }
      if (postsResult.status === "fulfilled") {
        setPosts(postsResult.value.content);
      }
      if (casesResult.status === "fulfilled") {
        setCases(casesResult.value.content);
      }
      if (servicesResult.status === "fulfilled") {
        setSiteCounts((current) => ({
          ...current,
          services: servicesResult.value.length,
        }));
      }
      if (partnersResult.status === "fulfilled") {
        setSiteCounts((current) => ({
          ...current,
          partners: partnersResult.value.length,
        }));
      }
      if (indicatorsResult.status === "fulfilled") {
        setSiteCounts((current) => ({
          ...current,
          indicators: indicatorsResult.value.length,
        }));
      }
      if (membersResult.status === "fulfilled") {
        setMembers(membersResult.value);
      }
      if (tasksResult.status === "fulfilled") {
        setTasks(tasksResult.value);
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, [isAdmin]);

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Admin";

  return (
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      aria-busy={loading}
    >
      <DashboardHero
        userName={firstName}
        stats={stats}
        members={members}
        tasks={tasks}
        loading={loading}
      />

      <DashboardKpis
        stats={stats}
        members={members}
        tasks={tasks}
        loading={loading}
        isAdmin={isAdmin}
      />

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <RecentContent posts={posts} cases={cases} loading={loading} />

        <div className="min-w-0 space-y-6">
          <PendingPanel
            stats={stats}
            members={members}
            tasks={tasks}
            loading={loading}
            isAdmin={isAdmin}
          />
          <SiteOverview
            services={siteCounts.services}
            partners={siteCounts.partners}
            indicators={siteCounts.indicators}
            loading={loading}
          />
        </div>
      </div>

      <QuickActions isAdmin={isAdmin} />
    </div>
  );
}

const memberModules = [
  {
    permission: "TASKS_VIEW",
    label: "Tarefas",
    description: "Acompanhe as entregas da equipe.",
    to: "/admin/tasks",
    icon: ClipboardList,
  },
  {
    permission: "POSTS_VIEW",
    label: "Blog",
    description: "Veja e gerencie as publicações.",
    to: "/admin/blog",
    icon: Newspaper,
  },
  {
    permission: "CASES_VIEW",
    label: "Cases de sucesso",
    description: "Projetos e resultados da D3TEC.",
    to: "/admin/cases",
    icon: Star,
  },
  {
    permission: "SERVICES_VIEW",
    label: "Serviços",
    description: "Soluções oferecidas pela equipe.",
    to: "/admin/services",
    icon: Briefcase,
  },
  {
    permission: "PARTNERS_VIEW",
    label: "Parceiros",
    description: "Empresas e instituições parceiras.",
    to: "/admin/partners",
    icon: Building2,
  },
  {
    permission: "INDICATORS_VIEW",
    label: "Indicadores",
    description: "Números e métricas do site.",
    to: "/admin/indicadores",
    icon: BarChart3,
  },
  {
    permission: "GALLERY_VIEW",
    label: "Galeria",
    description: "Fotos e registros da equipe.",
    to: "/admin/galeria",
    icon: Images,
  },
  {
    permission: "MEMBERS_VIEW",
    label: "Membros",
    description: "Perfis e diretorias da equipe.",
    to: "/admin/members",
    icon: Users,
  },
  {
    permission: "DIRECTORATES_VIEW",
    label: "Diretorias",
    description: "Organização e permissões da equipe.",
    to: "/admin/diretorias",
    icon: Network,
  },
  {
    permission: "CONTACTS_VIEW",
    label: "Contatos",
    description: "Mensagens recebidas pelo site.",
    to: "/admin/contacts",
    icon: Mail,
  },
];

function MemberDashboard() {
  const { user, permissions } = useAuth();
  const canViewTasks = permissions.includes("TASKS_VIEW");
  const [tasks, setTasks] = useState<TeamTask[]>([]);
  const [loading, setLoading] = useState(canViewTasks);

  useEffect(() => {
    if (!canViewTasks) return;

    let active = true;
    getTasks()
      .then((data) => {
        if (active) setTasks(data);
      })
      .catch(() => {
        if (active) setTasks([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [canViewTasks]);

  const firstName = user?.name?.trim().split(/\s+/)[0] || "membro";
  const visibleModules = memberModules.filter((module) =>
    permissions.includes(module.permission)
  );
  const inProgress = tasks.filter((task) => task.status === "IN_PROGRESS").length;
  const done = tasks.filter((task) => task.status === "DONE").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <section className="relative overflow-hidden rounded-admin border border-brand-blue-100 bg-white p-6 shadow-card dark:border-admin-border dark:bg-admin-surface sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-brand-blue-50 blur-3xl dark:bg-brand-violet/10"
        />
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-blue dark:text-brand-300">
            Painel da equipe
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Olá, {firstName}.
          </h1>
          <p className="mt-3 text-base leading-7 text-brand-950/80 dark:text-white/80">
            Este é o seu espaço de trabalho. As áreas disponíveis abaixo foram
            liberadas pelas suas diretorias.
          </p>

          {canViewTasks && (
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-admin border border-brand-blue-100 bg-brand-blue-50 px-3 py-1.5 text-xs font-semibold text-brand-blue dark:border-brand-electric/30 dark:bg-brand-electric/10 dark:text-brand-300">
                {loading ? "—" : tasks.length} tarefas
              </span>
              <span className="rounded-admin border border-brand-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-brand-950/80 dark:border-admin-border dark:bg-admin-surface dark:text-white/80">
                {loading ? "—" : inProgress} em andamento
              </span>
              <span className="rounded-admin border border-brand-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-brand-950/80 dark:border-admin-border dark:bg-admin-surface dark:text-white/80">
                {loading ? "—" : done} concluídas
              </span>
            </div>
          )}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4">
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-brand-950 dark:text-white">
            Seus acessos
          </h2>
          <p className="mt-1 text-sm text-brand-950/80 dark:text-white/80">
            Módulos liberados para o seu perfil.
          </p>
        </div>

        {visibleModules.length === 0 ? (
          <div className="rounded-admin border border-dashed border-brand-blue-200 bg-white p-8 text-center dark:border-admin-border dark:bg-admin-surface">
            <p className="text-sm font-medium text-brand-950/80 dark:text-white/80">
              Nenhum módulo adicional liberado. Fale com um administrador para
              vincular você a uma diretoria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleModules.map((module) => {
              const Icon = module.icon;
              return (
                <Link
                  key={module.to}
                  to={module.to}
                  className="group flex items-center gap-3 rounded-admin border border-brand-blue-100 bg-white p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-200">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-semibold text-brand-950 dark:text-white">
                      {module.label}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-brand-950/70 dark:text-white/70">
                      {module.description}
                    </p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-brand-blue transition-transform group-hover:translate-x-0.5 dark:text-brand-300" />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
