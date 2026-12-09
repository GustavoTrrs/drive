import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Mail,
  Pencil,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  deleteMember,
  getAllMembers,
  resendMemberInvite,
  type InviteResponse,
  type MemberAdminBackend,
} from "@/services/members.service";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { InviteResultModal } from "@/pages/members/components/InviteResultModal";
import { Input } from "@/components/ui/input";
import { fileUrl } from "@/services/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { MemberLinkIcon } from "@/pages/members/MemberLinkIcon";
import {
  memberLinkHref,
  memberLinkLabel,
} from "@/pages/members/memberLinks";

function fmtDate(value: string | null) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("pt-BR");
}

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

export default function AdminMembersPage() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [members, setMembers] = useState<MemberAdminBackend[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [search, setSearch] = useState("");
  const [diretoriaFiltro, setDiretoriaFiltro] = useState<number | "">("");
  const [deleteTarget, setDeleteTarget] =
    useState<MemberAdminBackend | null>(null);
  const [inviteResult, setInviteResult] = useState<InviteResponse | null>(null);
  const [resendingId, setResendingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getAllMembers()
      .then((data) => {
        if (active) setMembers(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadToken]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMember(deleteTarget.id);
      toast.success("Membro e conta excluídos com sucesso!");
      setDeleteTarget(null);
      setLoading(true);
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao excluir membro."));
    }
  }

  async function handleResend(member: MemberAdminBackend) {
    setResendingId(member.id);
    try {
      setInviteResult(await resendMemberInvite(member.id));
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao reenviar convite."));
    } finally {
      setResendingId(null);
    }
  }

  const directorias = Array.from(
    new Map(
      members
        .flatMap((member) => member.directorias ?? [])
        .map((diretoria) => [diretoria.id, diretoria])
    ).values()
  ).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const filtered = members.filter((member) => {
    if (
      diretoriaFiltro !== "" &&
      !(member.directorias ?? []).some(
        (diretoria) => diretoria.id === diretoriaFiltro
      )
    ) {
      return false;
    }
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      member.nome.toLowerCase().includes(term) ||
      member.email.toLowerCase().includes(term) ||
      (member.cargo ?? "").toLowerCase().includes(term) ||
      (member.directorias ?? []).some((diretoria) =>
        diretoria.nome.toLowerCase().includes(term)
      )
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
            Membros
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
            Gerencie os perfis públicos da equipe e suas contas de acesso.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/admin/members/invite")}
              className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
            >
              <Mail className="size-4" />
              Convidar membro
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/members/attach")}
              className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-blue transition-colors hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-brand-300 dark:hover:bg-brand-electric/20"
            >
              <UserPlus className="size-4" />
              Vincular usuário
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/members/new")}
              className="inline-flex items-center gap-2 rounded-admin border border-brand-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-brand-blue-50 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:hover:bg-brand-electric/20"
            >
              <Users className="size-4" />
              Novo membro
            </button>
          </div>
        )}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_240px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/80 dark:text-white/90" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome, e-mail, cargo ou diretoria..."
            className="h-11 rounded-admin border-brand-blue-100 bg-white pl-9 text-brand-950 placeholder:text-brand-950/50 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white dark:placeholder:text-brand-200/60"
          />
        </div>
        <select
          value={diretoriaFiltro}
          onChange={(event) =>
            setDiretoriaFiltro(
              event.target.value ? Number(event.target.value) : ""
            )
          }
          aria-label="Filtrar por diretoria"
          className="h-11 rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/20 dark:border-brand-electric/30 dark:bg-admin-surface dark:text-white"
        >
          <option value="">Todas as diretorias</option>
          {directorias.map((diretoria) => (
            <option key={diretoria.id} value={diretoria.id}>
              {diretoria.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="min-h-[200px] space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-admin border border-brand-blue-100 bg-white p-10 text-center shadow-card dark:border-admin-border dark:bg-admin-surface">
            <span className="mx-auto flex size-12 items-center justify-center rounded-admin bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
              <Users className="size-6" />
            </span>
            <p className="mt-4 font-heading text-lg font-semibold text-brand-950 dark:text-white">
              Nenhum membro encontrado
            </p>
            <p className="mt-1 text-sm text-brand-950/80 dark:text-white/90">
              {search
                ? "Tente outro termo de busca."
                : "Convide ou cadastre o primeiro membro da equipe."}
            </p>
          </div>
        ) : (
          filtered.map((member) => (
            <div
              key={member.id}
              className="rounded-admin border border-brand-blue-100 bg-white px-4 py-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-blue-200 hover:shadow-card-hover dark:border-admin-border dark:bg-admin-surface dark:hover:border-brand-magenta/50 sm:px-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-1 gap-3">
                  {member.fotoPerfil ? (
                    <img
                      src={fileUrl(member.fotoPerfil)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-12 shrink-0 rounded-full border border-brand-blue-100 object-cover dark:border-admin-border"
                    />
                  ) : (
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-blue-50 text-brand-blue dark:bg-brand-electric/15 dark:text-brand-300">
                      <Shield className="size-5" />
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="line-clamp-2 min-w-0 font-heading text-base font-semibold text-brand-950 dark:text-white sm:line-clamp-1">
                        {member.nome}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-admin border px-2.5 py-0.5 text-xs font-semibold",
                          member.role === "ADMIN"
                            ? "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200"
                            : "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300"
                        )}
                      >
                        {member.role}
                      </span>
                      {member.cargo && (
                        <span className="shrink-0 rounded-admin border border-brand-blue-100 bg-brand-blue-50/60 px-2.5 py-0.5 text-xs font-medium text-brand-950 dark:border-brand-electric/30 dark:bg-admin-surface-hover dark:text-white/90">
                          {member.cargo}
                        </span>
                      )}
                      {!member.emailVerified && (
                        <span className="shrink-0 rounded-admin border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:border-brand-violet/40 dark:bg-brand-magenta/15 dark:text-brand-300">
                          Convite pendente
                        </span>
                      )}
                      {member.exibirAoPublico && (
                        <span className="shrink-0 rounded-admin border border-brand-blue-200 bg-brand-blue-50 px-2.5 py-0.5 text-xs font-semibold text-brand-blue dark:border-brand-electric/40 dark:bg-brand-electric/15 dark:text-brand-blue-200">
                          Perfil público
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                        {member.email}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-950/80 dark:text-white/90">
                        {member.emailVerified ? (
                          <>
                            <Check className="size-3.5 text-brand-blue dark:text-brand-300" />
                            Verificado
                          </>
                        ) : (
                          <>
                            <X className="size-3.5 text-brand-950/80 dark:text-white/90" />
                            Não verificado
                          </>
                        )}
                      </span>
                      <span className="text-xs font-medium text-brand-950/80 dark:text-white/90">
                        Criado {fmtDate(member.createdAt)}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-950/55 dark:text-white/55">
                        Diretorias
                      </span>
                      {member.directorias?.length ? (
                        member.directorias.map((diretoria) => (
                          <span
                            key={diretoria.id}
                            className="rounded-admin border border-brand-blue-100 bg-brand-blue-50/70 px-2 py-0.5 text-[11px] font-semibold text-brand-blue dark:border-brand-electric/30 dark:bg-brand-electric/10 dark:text-brand-300"
                          >
                            {diretoria.nome}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-admin border border-dashed border-brand-blue-100 px-2 py-0.5 text-[11px] font-medium text-brand-950/60 dark:border-admin-border dark:text-white/60">
                          Sem diretoria
                        </span>
                      )}

                      {member.links?.some((link) => link.tipo === "GITHUB") && (
                        <span className="inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 bg-white px-2 py-0.5 text-[11px] font-semibold text-brand-950/75 dark:border-admin-border dark:bg-admin-surface dark:text-white/75">
                          <MemberLinkIcon tipo="GITHUB" className="size-3" />
                          GitHub
                        </span>
                      )}

                      <span
                        title={(member.permissions ?? []).join(", ")}
                        className="inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 bg-white px-2 py-0.5 text-[11px] font-semibold text-brand-950/75 dark:border-admin-border dark:bg-admin-surface dark:text-white/75"
                      >
                        <ShieldCheck className="size-3.5 text-brand-blue dark:text-brand-300" />
                        {member.role === "ADMIN"
                          ? "Acesso total"
                          : `${member.permissions?.length ?? 0} ${
                              member.permissions?.length === 1
                                ? "permissão"
                                : "permissões"
                            }`}
                      </span>
                    </div>

                    {member.links?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-3">
                        {member.links.map((link) => {
                          const href = memberLinkHref(link);
                          if (!href) return null;
                          return (
                            <a
                              key={`${link.tipo}-${link.url}`}
                              href={href}
                              target={href.startsWith("http") ? "_blank" : undefined}
                              rel={href.startsWith("http") ? "noreferrer" : undefined}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:text-brand-blue-deep dark:text-brand-300 dark:hover:text-brand-200"
                            >
                              <MemberLinkIcon tipo={link.tipo} className="size-3" />
                              {memberLinkLabel(link)}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/admin/members/${member.id}/edit`)
                      }
                      aria-label="Editar membro"
                      title="Editar membro"
                      className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                    >
                      <Pencil className="size-4" />
                    </button>
                    {!member.emailVerified && (
                      <button
                        type="button"
                        onClick={() => handleResend(member)}
                        disabled={resendingId === member.id}
                        aria-label="Reenviar convite"
                        title="Reenviar convite"
                        className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue disabled:opacity-50 dark:text-white/90 dark:hover:bg-brand-electric/20 dark:hover:text-brand-300"
                      >
                        <Mail className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(member)}
                      aria-label="Excluir membro"
                      title="Excluir membro"
                      className="flex size-9 items-center justify-center rounded-admin text-brand-950/80 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-white/90 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Excluir membro"
        message={`Excluir "${deleteTarget?.nome}" e a conta vinculada?`}
      />

      <InviteResultModal
        result={inviteResult}
        onClose={() => setInviteResult(null)}
      />
    </div>
  );
}
