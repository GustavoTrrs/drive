import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Loader2, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/shared/Modal";
import { Input } from "@/components/ui/input";
import { toAppErrorDetails } from "@/lib/appError";
import { cn } from "@/lib/utils";
import {
  addGithubTeamMember,
  createGithubTeam,
  deleteGithubTeam,
  getGithubOrgRepos,
  setGithubTeamRepo,
  updateGithubTeam,
  type GithubOrgRepo,
  type GithubTeamDetail,
  type GithubTeamRepo,
} from "@/services/github-teams.service";

const fieldClasses =
  "h-10 w-full rounded-admin border border-brand-blue-100 bg-white px-3 text-sm text-brand-950 dark:border-admin-border dark:bg-admin-surface dark:text-white";

const permissionOptions: Array<{
  value: GithubTeamRepo["permission"];
  label: string;
}> = [
  { value: "pull", label: "Leitura (pull)" },
  { value: "triage", label: "Triagem (triage)" },
  { value: "push", label: "Escrita (push)" },
  { value: "maintain", label: "Manutenção (maintain)" },
  { value: "admin", label: "Admin" },
];

const privacyOptions = [
  { value: "closed", label: "Fechado (visível para a organização)" },
  { value: "secret", label: "Secreto (só membros do time)" },
];

function SubmitButton({
  saving,
  label,
}: {
  saving: boolean;
  label: string;
}) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="inline-flex items-center gap-2 rounded-admin bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-deep disabled:opacity-50 dark:bg-brand-violet dark:hover:bg-brand-magenta"
    >
      {saving ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Plus className="size-4" />
      )}
      {label}
    </button>
  );
}

export function TeamFormModal({
  team,
  onClose,
  onSaved,
}: {
  team: GithubTeamDetail | null;
  onClose: () => void;
  onSaved: (detail: GithubTeamDetail) => void;
}) {
  const editando = Boolean(team);
  const [name, setName] = useState(team?.team.name ?? "");
  const [description, setDescription] = useState(team?.team.description ?? "");
  const [privacy, setPrivacy] = useState(team?.team.privacy ?? "closed");
  const [saving, setSaving] = useState(false);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nome = name.trim();
    if (!nome) {
      toast.error("Informe o nome do time.");
      return;
    }
    setSaving(true);
    try {
      const salvo = team
        ? await updateGithubTeam(team.team.id, {
            name: nome,
            description: description.trim() || null,
            privacy,
          })
        : await createGithubTeam({
            name: nome,
            description: description.trim() || null,
            privacy,
          });
      toast.success(editando ? "Time atualizado." : "Time criado.");
      onSaved(salvo);
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar o time.").message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={editando ? "Editar time" : "Novo time"}
      width="lg"
    >
      <form onSubmit={salvar} className="space-y-4">
        <div>
          <label
            htmlFor="team-name"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Nome
          </label>
          <Input
            id="team-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={255}
            disabled={saving}
            className="mt-1"
          />
        </div>

        <div>
          <label
            htmlFor="team-description"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Descrição
          </label>
          <textarea
            id="team-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={500}
            rows={3}
            disabled={saving}
            className={cn(fieldClasses, "mt-1 h-auto py-2")}
          />
        </div>

        <div>
          <label
            htmlFor="team-privacy"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Privacidade
          </label>
          <select
            id="team-privacy"
            value={privacy}
            onChange={(event) => setPrivacy(event.target.value)}
            disabled={saving}
            className={cn(fieldClasses, "mt-1")}
          >
            {privacyOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
          >
            Cancelar
          </button>
          <SubmitButton
            saving={saving}
            label={editando ? "Salvar alterações" : "Criar time"}
          />
        </div>
      </form>
    </Modal>
  );
}

export function AddMemberModal({
  team,
  onClose,
  onSaved,
}: {
  team: GithubTeamDetail;
  onClose: () => void;
  onSaved: (detail: GithubTeamDetail) => void;
}) {
  const [login, setLogin] = useState("");
  const [role, setRole] = useState<"member" | "maintainer">("member");
  const [saving, setSaving] = useState(false);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valor = login.trim();
    if (!valor) {
      toast.error("Informe o login do GitHub.");
      return;
    }
    setSaving(true);
    try {
      const atualizado = await addGithubTeamMember(team.team.id, {
        githubLogin: valor,
        role,
      });
      toast.success(`@${valor} adicionado ao time.`);
      onSaved(atualizado);
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível adicionar o membro.").message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={`Adicionar membro em ${team.team.name}`}>
      <form onSubmit={salvar} className="space-y-4">
        <div className="space-y-1 rounded-admin border border-brand-blue-100 bg-brand-blue-50/40 px-3 py-2 text-xs text-brand-950/70 dark:border-admin-border dark:bg-white/[0.03] dark:text-white/75">
          <p>
            O login precisa ser <strong>membro ativo</strong> da organização.
            Convites pendentes não são aceitos aqui.
          </p>
          <a
            href="https://github.com/orgs/D3TECej/people/pending_invitations"
            target="_blank"
            rel="noreferrer"
            className="inline-flex font-semibold text-brand-blue hover:underline dark:text-brand-300"
          >
            Ver convites pendentes no GitHub
          </a>
        </div>
        <div>
          <label
            htmlFor="member-login"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Login no GitHub
          </label>
          <Input
            id="member-login"
            value={login}
            onChange={(event) => setLogin(event.target.value)}
            placeholder="ex: joaosilva"
            maxLength={100}
            disabled={saving}
            className="mt-1"
          />
        </div>
        <div>
          <label
            htmlFor="member-role"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Papel
          </label>
          <select
            id="member-role"
            value={role}
            onChange={(event) =>
              setRole(event.target.value as "member" | "maintainer")
            }
            disabled={saving}
            className={cn(fieldClasses, "mt-1")}
          >
            <option value="member">Membro</option>
            <option value="maintainer">Maintainer</option>
          </select>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
          >
            Cancelar
          </button>
          <SubmitButton saving={saving} label="Adicionar" />
        </div>
      </form>
    </Modal>
  );
}

export function RepoAccessModal({
  team,
  repo,
  onClose,
  onSaved,
}: {
  team: GithubTeamDetail;
  repo: GithubTeamRepo | null;
  onClose: () => void;
  onSaved: (detail: GithubTeamDetail) => void;
}) {
  const editando = Boolean(repo);
  const [repos, setRepos] = useState<GithubOrgRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [selected, setSelected] = useState<string>(repo?.repoFullName ?? "");
  const [permission, setPermission] = useState<GithubTeamRepo["permission"]>(
    repo?.permission ?? "pull"
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getGithubOrgRepos()
      .then((data) => {
        if (active) setRepos(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        toast.error(
          toAppErrorDetails(
            error,
            "Não foi possível carregar os repositórios da organização."
          ).message
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return repos;
    return repos.filter((item) =>
      item.fullName.toLowerCase().includes(termo)
    );
  }, [busca, repos]);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) {
      toast.error("Selecione um repositório.");
      return;
    }
    setSaving(true);
    try {
      const atualizado = await setGithubTeamRepo(team.team.id, {
        repoFullName: selected,
        permission,
      });
      toast.success(
        editando ? "Permissão atualizada." : "Repositório concedido ao time."
      );
      onSaved(atualizado);
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível salvar o acesso.").message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={editando ? "Editar acesso" : `Adicionar repositório em ${team.team.name}`}
      width="lg"
    >
      <form onSubmit={salvar} className="space-y-4">
        {editando ? (
          <p className="rounded-admin border border-brand-blue-100 px-3 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white">
            {repo?.repoFullName}
          </p>
        ) : (
          <>
            <label className="relative block">
              <span className="sr-only">Buscar repositório</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-950/50 dark:text-white/50" />
              <Input
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar repositório"
                className="h-10 pl-9"
              />
            </label>

            <div className="max-h-56 space-y-1 overflow-y-auto rounded-admin border border-brand-blue-100 p-2 dark:border-admin-border">
              {loading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="size-5 animate-spin text-admin-accent" />
                </div>
              ) : filtrados.length === 0 ? (
                <p className="px-2 py-4 text-center text-xs text-brand-950/55 dark:text-white/55">
                  Nenhum repositório encontrado.
                </p>
              ) : (
                filtrados.map((item) => (
                  <button
                    key={item.fullName}
                    type="button"
                    onClick={() => setSelected(item.fullName)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-admin px-3 py-2 text-left text-xs transition-colors",
                      selected === item.fullName
                        ? "bg-brand-blue/10 text-brand-blue dark:bg-brand-electric/20 dark:text-brand-blue-200"
                        : "text-brand-950 hover:bg-brand-blue-50 dark:text-white dark:hover:bg-admin-surface-hover"
                    )}
                  >
                    <span className="truncate font-semibold">{item.fullName}</span>
                    <span className="shrink-0 text-[10px] uppercase tracking-wide">
                      {item.privateRepo ? "privado" : "público"}
                    </span>
                  </button>
                ))
              )}
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="repo-permission"
            className="text-[11px] font-semibold uppercase tracking-wide text-brand-950/60 dark:text-white/60"
          >
            Nível de acesso
          </label>
          <select
            id="repo-permission"
            value={permission}
            onChange={(event) =>
              setPermission(event.target.value as GithubTeamRepo["permission"])
            }
            disabled={saving}
            className={cn(fieldClasses, "mt-1")}
          >
            {permissionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
          >
            Cancelar
          </button>
          <SubmitButton saving={saving} label={editando ? "Salvar" : "Conceder"} />
        </div>
      </form>
    </Modal>
  );
}

export function DeleteTeamModal({
  team,
  onClose,
  onDeleted,
}: {
  team: GithubTeamDetail;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [confirmacao, setConfirmacao] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function excluir() {
    setDeleting(true);
    try {
      await deleteGithubTeam(team.team.id);
      toast.success("Time excluído no GitHub.");
      onDeleted();
      onClose();
    } catch (error: unknown) {
      toast.error(
        toAppErrorDetails(error, "Não foi possível excluir o time.").message
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Excluir time">
      <div className="space-y-4">
        <p className="text-sm text-brand-950/75 dark:text-white/75">
          Esta ação exclui o time <strong>{team.team.name}</strong> no GitHub e
          remove o espelho local. Digite o nome do time para confirmar.
        </p>
        <Input
          value={confirmacao}
          onChange={(event) => setConfirmacao(event.target.value)}
          placeholder={team.team.name}
          disabled={deleting}
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-admin border border-brand-blue-100 px-4 py-2 text-sm font-semibold text-brand-950 dark:border-admin-border dark:text-white"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void excluir()}
            disabled={deleting || confirmacao.trim() !== team.team.name}
            className="inline-flex items-center gap-2 rounded-admin bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            Excluir time
          </button>
        </div>
      </div>
    </Modal>
  );
}
