import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  FolderGit2,
  Link2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Modal } from "@/components/shared/Modal";
import { Pagination } from "@/components/shared/Pagination";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { formatDateTime } from "@/lib/date";
import { toAppErrorDetails } from "@/lib/appError";
import { cn } from "@/lib/utils";
import {
  getGithubTeamMemberOptions,
  getGithubTeams,
  linkGithubTeamMember,
  removeGithubTeamMember,
  removeGithubTeamRepo,
  syncGithubTeams,
  type GithubTeamDetail,
  type GithubTeamMember,
  type GithubTeamMemberOption,
  type GithubTeamRepo,
} from "@/services/github-teams.service";
import {
  AddMemberModal,
  DeleteTeamModal,
  RepoAccessModal,
  TeamFormModal,
} from "./components/TeamWriteModals";

const permissionLabels: Record<GithubTeamRepo["permission"], string> = {
  pull: "Leitura",
  triage: "Triagem",
  push: "Escrita",
  maintain: "Manutenção",
  admin: "Admin",
};

const permissionClasses: Record<GithubTeamRepo["permission"], string> = {
  pull: "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-white/70",
  triage:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
  push: "border-brand-blue-200 bg-brand-blue-50 text-brand-blue dark:border-brand-blue/40 dark:bg-brand-electric/15 dark:text-brand-blue-200",
  maintain:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-200",
  admin:
    "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-500/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-200",
};

type LinkTarget = {
  teamId: number;
  login: string;
  currentMemberId: number | null;
};

function initials(login: string) {
  return login.slice(0, 2).toUpperCase();
}

function MemberRow({
  member,
  canManage,
  onEdit,
  onRemove,
}: {
  member: GithubTeamMember;
  canManage: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-[11px] font-bold text-brand-blue dark:bg-brand-electric/20 dark:text-brand-blue-200">
        {initials(member.githubLogin)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-brand-950 dark:text-white">
          @{member.githubLogin}
        </p>
        <p className="truncate text-xs text-brand-950/65 dark:text-white/70">
          {member.memberName ?? "não vinculado ao painel"}
        </p>
      </div>
      {member.role === "maintainer" && (
        <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-200">
          maintainer
        </span>
      )}
      {canManage && (
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onEdit}
            title={member.memberId ? "Trocar vínculo" : "Vincular a um membro"}
            aria-label={`Editar vínculo de ${member.githubLogin}`}
            className="flex size-7 items-center justify-center rounded-admin text-brand-950/60 transition-colors hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-white"
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            title="Remover do time no GitHub"
            aria-label={`Remover ${member.githubLogin} do time`}
            className="flex size-7 items-center justify-center rounded-admin text-brand-950/60 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-white/70 dark:hover:bg-red-500/10 dark:hover:text-red-300"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      )}
    </li>
  );
}

function LinkMemberModal({
  target,
  options,
  onClose,
  onLinked,
}: {
  target: LinkTarget;
  options: GithubTeamMemberOption[];
  onClose: () => void;
  onLinked: (detail: GithubTeamDetail) => void;
}) {
  const [busca, setBusca] = useState("");
  const [selected, setSelected] = useState<number | null>(target.currentMemberId);
  const [saving, setSaving] = useState(false);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return options;
    return options.filter(
      (option) =>
        option.nome.toLowerCase().includes(termo) ||
        option.email.toLowerCase().includes(termo)
    );
  }, [busca, options]);

  async function salvar() {
    setSaving(true);
    try {
      const detalhe = await linkGithubTeamMember(
        target.teamId,
        target.login,
        selected
      );
      toast.success(
        selected == null
          ? `Vínculo de @${target.login} removido.`
          : `@${target.login} vinculado ao painel.`
      );
      onLinked(detalhe);
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar o vínculo.").message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={`Vincular @${target.login}`} width="lg">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/70 dark:text-white/70">
          O vínculo é local e não altera o time no GitHub. Ele serve para o
          painel reconhecer o membro atrás do login.
        </p>

        <label className="relative block">
          <span className="sr-only">Buscar membro</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/50 dark:text-white/50" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome ou e-mail"
            className="h-10 pl-9"
          />
        </label>

        <div className="max-h-64 space-y-1 overflow-y-auto rounded-admin border border-brand-blue-100 p-2 dark:border-admin-border">
          {filtrados.length === 0 ? (
            <p className="px-2 py-4 text-center text-xs text-brand-950/55 dark:text-white/55">
              Nenhum membro encontrado.
            </p>
          ) : (
            filtrados.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() =>
                  setSelected((atual) => (atual === option.id ? null : option.id))
                }
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-admin px-3 py-2 text-left text-xs transition-colors",
                  selected === option.id
                    ? "bg-brand-blue/10 text-brand-blue dark:bg-brand-electric/20 dark:text-brand-blue-200"
                    : "text-brand-950 hover:bg-brand-blue-50 dark:text-white dark:hover:bg-admin-surface-hover"
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {option.nome}
                  </span>
                  <span className="block truncate text-[10px] text-brand-950/55 dark:text-white/55">
                    {option.email}
                  </span>
                </span>
                {selected === option.id && (
                  <span className="text-[10px] font-semibold uppercase">
                    selecionado
                  </span>
                )}
              </button>
            ))
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {target.currentMemberId != null && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-admin border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-300 dark:hover:bg-red-500/10"
            >
              Desvincular
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void salvar()}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Link2 className="size-4" />
            )}
            Salvar vínculo
          </button>
        </div>
      </div>
    </Modal>
  );
}

function TeamCard({
  detail,
  canManage,
  onEditMember,
  onRemoveMember,
  onAddMember,
  onEditRepo,
  onAddRepo,
  onRemoveRepo,
  onEditTeam,
  onDeleteTeam,
}: {
  detail: GithubTeamDetail;
  canManage: boolean;
  onEditMember: (target: LinkTarget) => void;
  onRemoveMember: (target: LinkTarget) => void;
  onAddMember: () => void;
  onEditRepo: (repo: GithubTeamRepo) => void;
  onAddRepo: () => void;
  onRemoveRepo: (repo: GithubTeamRepo) => void;
  onEditTeam: () => void;
  onDeleteTeam: () => void;
}) {
  const { team, members, repos } = detail;

  return (
    <article className="flex min-w-0 flex-col rounded-admin border border-brand-blue-100 bg-white shadow-card dark:border-admin-border dark:bg-admin-surface">
      <div className="border-b border-brand-blue-100 px-5 py-4 dark:border-admin-border">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-heading text-lg font-semibold text-brand-950 dark:text-white">
              {team.name}
            </h2>
            <p className="truncate text-xs text-brand-950/65 dark:text-white/70">
              {team.slug}
              {team.parentName ? ` · pai: ${team.parentName}` : ""}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <span className="rounded-full border border-brand-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-950/65 dark:border-admin-border dark:text-white/70">
              {team.privacy === "secret" ? "Secreto" : "Fechado"}
            </span>
            {canManage && (
              <>
                <button
                  type="button"
                  onClick={onEditTeam}
                  title="Editar time"
                  aria-label={`Editar time ${team.name}`}
                  className="flex size-8 items-center justify-center rounded-admin text-brand-950/60 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-white"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={onDeleteTeam}
                  title="Excluir time"
                  aria-label={`Excluir time ${team.name}`}
                  className="flex size-8 items-center justify-center rounded-admin text-brand-950/60 hover:bg-red-50 hover:text-red-600 dark:text-white/70 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                >
                  <Trash2 className="size-4" />
                </button>
              </>
            )}
          </div>
        </div>
        {team.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-brand-950/70 dark:text-white/75">
            {team.description}
          </p>
        )}
        {team.syncError && (
          <p className="mt-2 flex items-start gap-1 rounded-admin bg-red-50 px-2 py-1.5 text-[11px] font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-200">
            <AlertTriangle className="mt-0.5 size-3 shrink-0" />
            {team.syncError}
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 py-4">
        <section className="min-w-0 rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 p-3 dark:border-admin-border dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-950/70 dark:text-white/75">
              <FolderGit2 className="size-4" />
              Repositórios ({repos.length})
            </h3>
            {canManage && (
              <button
                type="button"
                onClick={onAddRepo}
                className="inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 bg-white px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-brand-300 dark:hover:bg-admin-surface-hover"
              >
                <Plus className="size-3.5" />
                Adicionar
              </button>
            )}
          </div>
          {repos.length === 0 ? (
            <p className="mt-3 text-xs text-brand-950/65 dark:text-white/65">
              Nenhum repositório.
            </p>
          ) : (
            <ul className="mt-2 max-h-60 space-y-1.5 overflow-y-auto pr-1">
              {repos.map((repo) => (
                <li
                  key={repo.repoFullName}
                  className="flex flex-wrap items-center gap-2 rounded-admin border border-brand-blue-100 bg-white px-3 py-2 dark:border-admin-border dark:bg-admin-surface"
                >
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-brand-950 dark:text-white">
                    {repo.repoFullName}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                      permissionClasses[repo.permission]
                    )}
                  >
                    {permissionLabels[repo.permission]}
                  </span>
                  {canManage && (
                    <span className="flex shrink-0 items-center">
                      <button
                        type="button"
                        onClick={() => onEditRepo(repo)}
                        title="Alterar permissão"
                        aria-label={`Editar acesso a ${repo.repoFullName}`}
                        className="flex size-7 items-center justify-center rounded-admin text-brand-950/60 hover:bg-brand-blue-50 hover:text-brand-blue dark:text-white/70 dark:hover:bg-admin-surface-hover dark:hover:text-white"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveRepo(repo)}
                        title="Revogar acesso"
                        aria-label={`Revogar acesso a ${repo.repoFullName}`}
                        className="flex size-7 items-center justify-center rounded-admin text-brand-950/60 hover:bg-red-50 hover:text-red-600 dark:text-white/70 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0 rounded-admin border border-brand-blue-100 p-3 dark:border-admin-border">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-950/70 dark:text-white/75">
              <Users className="size-4" />
              Membros ({members.length})
            </h3>
            {canManage && (
              <button
                type="button"
                onClick={onAddMember}
                className="inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 bg-white px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-brand-300 dark:hover:bg-admin-surface-hover"
              >
                <Plus className="size-3.5" />
                Adicionar
              </button>
            )}
          </div>
          {members.length === 0 ? (
            <p className="mt-3 text-xs text-brand-950/65 dark:text-white/65">
              Nenhum membro.
            </p>
          ) : (
            <ul className="mt-2 max-h-72 divide-y divide-brand-blue-100 overflow-y-auto pr-1 dark:divide-admin-border">
              {members.map((member) => (
                <MemberRow
                  key={member.githubLogin}
                  member={member}
                  canManage={canManage}
                  onEdit={() =>
                    onEditMember({
                      teamId: team.id,
                      login: member.githubLogin,
                      currentMemberId: member.memberId,
                    })
                  }
                  onRemove={() =>
                    onRemoveMember({
                      teamId: team.id,
                      login: member.githubLogin,
                      currentMemberId: member.memberId,
                    })
                  }
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-auto flex flex-col items-start gap-1 border-t border-brand-blue-100 px-5 py-2.5 text-xs text-brand-950/65 dark:border-admin-border dark:text-white/70 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {team.syncedAt
            ? `sincronizado em ${formatDateTime(team.syncedAt)}`
            : "nunca sincronizado"}
        </span>
        <span>
          {members.length} membro(s) · {repos.length} repo(s)
        </span>
      </div>
    </article>
  );
}

export default function AdminGithubTeamsPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("GITHUB_MANAGE");

  const [busca, setBusca] = useState("");
  const [buscaDebounced, setBuscaDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [teams, setTeams] = useState<GithubTeamDetail[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [reload, setReload] = useState(0);
  const [options, setOptions] = useState<GithubTeamMemberOption[]>([]);
  const [linkTarget, setLinkTarget] = useState<LinkTarget | null>(null);

  const [teamForm, setTeamForm] = useState<{
    mode: "create" | "edit";
    detail: GithubTeamDetail | null;
  } | null>(null);
  const [addMemberTeam, setAddMemberTeam] = useState<GithubTeamDetail | null>(null);
  const [repoModal, setRepoModal] = useState<{
    team: GithubTeamDetail;
    repo: GithubTeamRepo | null;
  } | null>(null);
  const [deleteTeamTarget, setDeleteTeamTarget] =
    useState<GithubTeamDetail | null>(null);
  const [removeMemberTarget, setRemoveMemberTarget] = useState<{
    team: GithubTeamDetail;
    login: string;
  } | null>(null);
  const [revokeRepoTarget, setRevokeRepoTarget] = useState<{
    team: GithubTeamDetail;
    repo: GithubTeamRepo;
  } | null>(null);
  const [busyConfirm, setBusyConfirm] = useState(false);

  useEffect(() => {
    const termo = busca.trim();
    if (termo === buscaDebounced) return;
    const timer = setTimeout(() => {
      setBuscaDebounced(termo);
      setPage(1);
      setLoading(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [busca, buscaDebounced]);

  useEffect(() => {
    let active = true;
    getGithubTeams({ busca: buscaDebounced, page: page - 1, size: 20 })
      .then((data) => {
        if (!active) return;
        setTeams(data.content);
        setTotalPages(data.totalPages);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          toAppErrorDetails(
            requestError,
            "Não foi possível carregar os times do GitHub."
          ).message
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buscaDebounced, page, reload]);

  useEffect(() => {
    let active = true;
    getGithubTeamMemberOptions()
      .then((data) => {
        if (active) setOptions(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const ultimaSync = useMemo(() => {
    const datas = teams
      .map((detail) => detail.team.syncedAt)
      .filter((valor): valor is string => Boolean(valor))
      .map((valor) => new Date(valor).getTime());
    return datas.length > 0 ? new Date(Math.max(...datas)) : null;
  }, [teams]);

  function atualizarTime(detalhe: GithubTeamDetail) {
    setTeams((atuais) =>
      atuais.map((item) =>
        item.team.id === detalhe.team.id ? detalhe : item
      )
    );
  }

  function timeSalvo(detalhe: GithubTeamDetail) {
    if (teamForm?.mode === "create") {
      setLoading(true);
      setReload((valor) => valor + 1);
      return;
    }
    atualizarTime(detalhe);
  }

  function timeExcluido() {
    if (deleteTeamTarget) {
      setTeams((atuais) =>
        atuais.filter((item) => item.team.id !== deleteTeamTarget.team.id)
      );
    }
  }

  async function confirmarRemocaoMembro() {
    if (!removeMemberTarget) return;
    setBusyConfirm(true);
    try {
      const atualizado = await removeGithubTeamMember(
        removeMemberTarget.team.team.id,
        removeMemberTarget.login
      );
      toast.success(`@${removeMemberTarget.login} removido do time.`);
      atualizarTime(atualizado);
      setRemoveMemberTarget(null);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível remover o membro.").message
      );
    } finally {
      setBusyConfirm(false);
    }
  }

  async function confirmarRevogacaoRepo() {
    if (!revokeRepoTarget) return;
    setBusyConfirm(true);
    try {
      const atualizado = await removeGithubTeamRepo(
        revokeRepoTarget.team.team.id,
        revokeRepoTarget.repo.repoFullName
      );
      toast.success("Acesso ao repositório revogado.");
      atualizarTime(atualizado);
      setRevokeRepoTarget(null);
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível revogar o acesso.").message
      );
    } finally {
      setBusyConfirm(false);
    }
  }

  async function sincronizar() {
    setSyncing(true);
    try {
      const resultado = await syncGithubTeams();
      if (!resultado.tokenConfigurado) {
        toast.error("Configure GITHUB_TOKEN para sincronizar os times.");
        return;
      }
      if (resultado.erro) {
        toast.error(resultado.erro);
      } else {
        toast.success(`${resultado.times} time(s) sincronizado(s).`);
      }
      setLoading(true);
      setReload((valor) => valor + 1);
    } catch (requestError: unknown) {
      toast.error(
        toAppErrorDetails(requestError, "Não foi possível sincronizar.").message
      );
    } finally {
      setSyncing(false);
    }
  }

  const filtrado = Boolean(buscaDebounced);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="size-5 text-admin-accent" />
            <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-950 dark:text-white sm:text-4xl">
              Times do GitHub
            </h1>
          </div>
          <p className="mt-2 max-w-2xl text-base leading-7 text-brand-950/80 dark:text-white/90">
            Times da organização com seus membros e repositórios. Edite o time,
            os membros e o acesso aos repositórios; o vínculo login → membro
            também é editável aqui.
          </p>
        </div>
        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTeamForm({ mode: "create", detail: null })}
              className="inline-flex w-fit items-center gap-2 rounded-admin border border-brand-blue-100 bg-white px-4 py-3 text-sm font-semibold text-brand-950 hover:bg-brand-blue-50 dark:border-admin-border dark:bg-admin-surface dark:text-white dark:hover:bg-admin-surface-hover"
            >
              <Plus className="size-4" />
              Novo time
            </button>
            <button
              type="button"
              onClick={() => void sincronizar()}
              disabled={syncing}
              className="inline-flex w-fit items-center gap-2 rounded-admin bg-brand-blue px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-blue/20 transition-colors hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:shadow-brand-magenta/20 dark:hover:bg-brand-magenta"
            >
              {syncing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              Sincronizar agora
            </button>
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-admin border border-brand-blue-100 bg-white p-3 dark:border-admin-border dark:bg-admin-surface">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Buscar time</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/50 dark:text-white/50" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome ou slug"
            className="h-10 pl-9"
          />
        </label>
        <span className="text-xs text-brand-950/60 dark:text-white/60">
          {teams.length} time(s) ·{" "}
          {ultimaSync
            ? `última sincronização: ${formatDateTime(ultimaSync)}`
            : "nenhuma sincronização ainda"}
        </span>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-admin border border-brand-blue-100 bg-white dark:border-admin-border dark:bg-admin-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-admin border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      ) : teams.length === 0 ? (
        <div className="rounded-admin border border-dashed border-brand-blue-200 p-10 text-center dark:border-admin-border">
          <Users className="mx-auto size-8 text-brand-blue/70 dark:text-brand-300" />
          <p className="mt-3 text-sm font-semibold text-brand-950 dark:text-white">
            {filtrado ? "Nenhum time encontrado" : "Nenhum time sincronizado"}
          </p>
          <p className="mt-1 text-xs text-brand-950/65 dark:text-white/65">
            {filtrado
              ? "Ajuste a busca para ver a lista completa."
              : "Clique em Sincronizar agora. O token precisa de Members (read) e Administration (read)."}
          </p>
          {filtrado && (
            <button
              type="button"
              onClick={() => {
                setBusca("");
                setBuscaDebounced("");
                setPage(1);
                setLoading(true);
              }}
              className="mt-4 inline-flex items-center gap-1 rounded-admin border border-brand-blue-100 px-3 py-1.5 text-xs font-semibold text-brand-950 dark:border-admin-border dark:text-white"
            >
              <X className="size-3" />
              Limpar busca
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {teams.map((detail) => (
              <TeamCard
                key={detail.team.id}
                detail={detail}
                canManage={canManage}
                onEditMember={setLinkTarget}
                onRemoveMember={(target) =>
                  setRemoveMemberTarget({ team: detail, login: target.login })
                }
                onAddMember={() => setAddMemberTeam(detail)}
                onEditRepo={(repo) => setRepoModal({ team: detail, repo })}
                onAddRepo={() => setRepoModal({ team: detail, repo: null })}
                onRemoveRepo={(repo) => setRevokeRepoTarget({ team: detail, repo })}
                onEditTeam={() => setTeamForm({ mode: "edit", detail })}
                onDeleteTeam={() => setDeleteTeamTarget(detail)}
              />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(valor) => {
              setLoading(true);
              setPage(valor);
            }}
          />
        </>
      )}

      {linkTarget && (
        <LinkMemberModal
          target={linkTarget}
          options={options}
          onClose={() => setLinkTarget(null)}
          onLinked={atualizarTime}
        />
      )}

      {teamForm && (
        <TeamFormModal
          team={teamForm.mode === "edit" ? teamForm.detail : null}
          onClose={() => setTeamForm(null)}
          onSaved={timeSalvo}
        />
      )}

      {addMemberTeam && (
        <AddMemberModal
          team={addMemberTeam}
          onClose={() => setAddMemberTeam(null)}
          onSaved={atualizarTime}
        />
      )}

      {repoModal && (
        <RepoAccessModal
          team={repoModal.team}
          repo={repoModal.repo}
          onClose={() => setRepoModal(null)}
          onSaved={atualizarTime}
        />
      )}

      {deleteTeamTarget && (
        <DeleteTeamModal
          team={deleteTeamTarget}
          onClose={() => setDeleteTeamTarget(null)}
          onDeleted={timeExcluido}
        />
      )}

      <ConfirmModal
        isOpen={removeMemberTarget != null}
        onClose={() => {
          if (!busyConfirm) setRemoveMemberTarget(null);
        }}
        onConfirm={() => void confirmarRemocaoMembro()}
        title="Remover membro do time"
        message={
          removeMemberTarget
            ? `Remover @${removeMemberTarget.login} do time no GitHub?`
            : ""
        }
      />

      <ConfirmModal
        isOpen={revokeRepoTarget != null}
        onClose={() => {
          if (!busyConfirm) setRevokeRepoTarget(null);
        }}
        onConfirm={() => void confirmarRevogacaoRepo()}
        title="Revogar acesso ao repositório"
        message={
          revokeRepoTarget
            ? `Revogar o acesso do time ao repositório ${revokeRepoTarget.repo.repoFullName}?`
            : ""
        }
      />
    </div>
  );
}
