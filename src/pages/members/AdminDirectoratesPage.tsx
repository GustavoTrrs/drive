import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Loader2,
  Network,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  deleteDirectorate,
  getAllDirectorates,
  getPermissionCatalog,
  updateDirectorate,
  type DirectoratePayload,
  type PermissionDefinition,
} from "@/services/directorates.service";
import {
  getAllMembers,
  type Directorate,
  type MemberAdminBackend,
} from "@/services/members.service";
import {
  DirectorateEditorDrawer,
  type DirectorateTab,
} from "./components/DirectorateEditorDrawer";

type DrawerState = {
  directorate: Directorate | null;
  tab: DirectorateTab;
};

function payloadFor(
  directorate: Directorate,
  ordem = directorate.ordem
): DirectoratePayload {
  return {
    nome: directorate.nome,
    descricao: directorate.descricao ?? "",
    ordem,
    ativo: directorate.ativo,
    permissions: directorate.permissions ?? [],
  };
}

export default function AdminDirectoratesPage() {
  const { hasPermission, isAdmin } = useAuth();
  const canManage = hasPermission("DIRECTORATES_MANAGE");

  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [members, setMembers] = useState<MemberAdminBackend[]>([]);
  const [membersUnavailable, setMembersUnavailable] = useState(false);
  const [permissionCatalog, setPermissionCatalog] = useState<
    PermissionDefinition[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState<DrawerState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Directorate | null>(null);
  const [reorderingId, setReorderingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const [directoratesResult, membersResult, catalogResult] =
      await Promise.allSettled([
        getAllDirectorates(),
        getAllMembers(),
        getPermissionCatalog(),
      ]);

    if (directoratesResult.status === "fulfilled") {
      setDirectorates(directoratesResult.value);
    } else {
      toast.error("Erro ao carregar diretorias.");
    }

    if (membersResult.status === "fulfilled") {
      setMembers(membersResult.value);
      setMembersUnavailable(false);
    } else {
      setMembers([]);
      setMembersUnavailable(true);
    }

    if (catalogResult.status === "fulfilled") {
      setPermissionCatalog(catalogResult.value);
    } else {
      toast.error("Erro ao carregar o catálogo de permissões.");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const catalogByCode = useMemo(
    () => new Map(permissionCatalog.map((item) => [item.code, item])),
    [permissionCatalog]
  );

  function membersOf(diretoriaId: number) {
    return members.filter((member) =>
      member.directorias?.some((item) => item.id === diretoriaId)
    );
  }

  function moduleCount(directorate: Directorate) {
    const groups = new Set<string>();
    for (const code of directorate.permissions ?? []) {
      const definition = catalogByCode.get(code);
      if (definition) groups.add(definition.group);
    }
    return groups.size;
  }

  function openDrawer(directorate: Directorate | null, tab: DirectorateTab) {
    setDrawer({ directorate, tab });
  }

  async function move(directorate: Directorate, direction: -1 | 1) {
    const active = directorates.filter((item) => item.ativo);
    const index = active.findIndex((item) => item.id === directorate.id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= active.length) return;

    const target = active[targetIndex];
    setReorderingId(directorate.id);

    try {
      if (directorate.ordem === target.ordem) {
        const reordered = [...active];
        [reordered[index], reordered[targetIndex]] = [
          reordered[targetIndex],
          reordered[index],
        ];
        const updates = reordered
          .map((item, position) => ({ item, ordem: position }))
          .filter(({ item, ordem }) => item.ordem !== ordem);

        await Promise.all(
          updates.map(({ item, ordem }) =>
            updateDirectorate(item.id, payloadFor(item, ordem))
          )
        );
      } else {
        await Promise.all([
          updateDirectorate(
            directorate.id,
            payloadFor(directorate, target.ordem)
          ),
          updateDirectorate(target.id, payloadFor(target, directorate.ordem)),
        ]);
      }
      await load();
    } catch {
      toast.error("Não foi possível reordenar as diretorias.");
    } finally {
      setReorderingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteDirectorate(deleteTarget.id);
      toast.success("Diretoria excluída.");
      setDeleteTarget(null);
      await load();
    } catch {
      toast.error("Erro ao excluir diretoria.");
    }
  }

  const activeDirectorates = directorates.filter((item) => item.ativo);
  const inactiveDirectorates = directorates.filter((item) => !item.ativo);

  function renderCard(directorate: Directorate, enableReorder: boolean) {
    const diretoriaMembers = membersOf(directorate.id);
    const modules = moduleCount(directorate);
    const activeIndex = activeDirectorates.findIndex(
      (item) => item.id === directorate.id
    );
    const first = activeIndex <= 0;
    const last = activeIndex === activeDirectorates.length - 1;
    const moving = reorderingId === directorate.id;

    return (
      <article
        key={directorate.id}
        className="rounded-admin border border-admin-border bg-admin-surface p-5 shadow-sm"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openDrawer(directorate, "config")}
                className="font-heading text-lg font-semibold text-admin-text hover:text-admin-accent"
              >
                {directorate.nome}
              </button>
              <span className="rounded-none border border-admin-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
                Ordem {directorate.ordem}
              </span>
              {!directorate.ativo && (
                <span className="rounded-none border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  Inativa
                </span>
              )}
            </div>

            {directorate.descricao && (
              <p className="mt-1 text-sm text-admin-muted">
                {directorate.descricao}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-admin-muted">
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5 text-admin-accent" />
                {membersUnavailable
                  ? "Membros indisponíveis"
                  : `${diretoriaMembers.length} membro${
                      diretoriaMembers.length === 1 ? "" : "s"
                    }`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-admin-accent" />
                {modules} módulo{modules === 1 ? "" : "s"} liberado
                {modules === 1 ? "" : "s"}
              </span>
            </div>

            <div className="mt-3 border-t border-admin-border pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-admin-muted">
                Membros
              </p>
              {membersUnavailable ? (
                <p className="mt-1.5 text-xs text-admin-muted">
                  Sua conta não tem acesso à lista de membros.
                </p>
              ) : diretoriaMembers.length === 0 ? (
                <p className="mt-1.5 text-xs text-admin-muted">
                  Nenhum membro associado.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {diretoriaMembers.map((member) => (
                    <Link
                      key={member.id}
                      to={`/admin/members/${member.id}/edit`}
                      title={member.cargo || member.email}
                      className="rounded-none border border-admin-border bg-admin-surface-soft px-2 py-1 text-xs font-semibold text-admin-text transition-colors hover:border-admin-accent/40 hover:text-admin-accent"
                    >
                      {member.nome}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {canManage && enableReorder && (
              <div className="flex items-center rounded-admin border border-admin-border">
                <button
                  type="button"
                  onClick={() => void move(directorate, -1)}
                  disabled={first || moving || reorderingId != null}
                  aria-label={`Mover ${directorate.nome} para cima`}
                  title="Mover para cima"
                  className="flex size-8 items-center justify-center text-admin-muted transition-colors hover:text-admin-text disabled:cursor-not-allowed disabled:opacity-35"
                >
                  {moving ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ArrowUp className="size-3.5" />
                  )}
                </button>
                <span className="h-4 w-px bg-admin-border" />
                <button
                  type="button"
                  onClick={() => void move(directorate, 1)}
                  disabled={last || moving || reorderingId != null}
                  aria-label={`Mover ${directorate.nome} para baixo`}
                  title="Mover para baixo"
                  className="flex size-8 items-center justify-center text-admin-muted transition-colors hover:text-admin-text disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowDown className="size-3.5" />
                </button>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => openDrawer(directorate, "config")}
              className="h-9 border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
            >
              {canManage ? (
                <Pencil className="size-3.5" />
              ) : (
                <Eye className="size-3.5" />
              )}
              {canManage ? "Gerenciar" : "Visualizar"}
            </Button>

            {canManage && (
              <Button
                type="button"
                variant="outline"
                onClick={() => openDrawer(directorate, "members")}
                className="h-9 border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
              >
                <Users className="size-3.5" />
                Membros ({diretoriaMembers.length})
              </Button>
            )}

            {canManage && (
              <button
                type="button"
                onClick={() => setDeleteTarget(directorate)}
                aria-label={`Excluir ${directorate.nome}`}
                title="Excluir diretoria"
                className="flex size-9 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
              >
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-admin-text sm:text-4xl">
            Diretorias
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-admin-muted">
            Organize os membros, as permissões e o acesso às pastas de cada
            diretoria em um só lugar.
          </p>
        </div>
        <Button
          onClick={() => openDrawer(null, "config")}
          disabled={!canManage}
          className="rounded-admin bg-brand-violet text-white hover:bg-brand-magenta"
        >
          <Plus className="size-4" />
          Nova diretoria
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="h-36 animate-pulse rounded-admin border border-admin-border bg-admin-surface" />
          <div className="h-36 animate-pulse rounded-admin border border-admin-border bg-admin-surface" />
        </div>
      ) : directorates.length === 0 ? (
        <div className="rounded-admin border border-admin-border bg-admin-surface p-10 text-center shadow-sm">
          <Network className="mx-auto size-8 text-admin-accent" />
          <p className="mt-3 font-heading text-lg font-semibold text-admin-text">
            Nenhuma diretoria cadastrada
          </p>
          <p className="mt-1 text-sm text-admin-muted">
            Crie a primeira diretoria para organizar a equipe.
          </p>
          {canManage && (
            <Button
              onClick={() => openDrawer(null, "config")}
              className="mt-4 bg-brand-violet text-white hover:bg-brand-magenta"
            >
              <Plus className="size-4" />
              Nova diretoria
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <section aria-label="Diretorias ativas" className="space-y-3">
            {activeDirectorates.length === 0 ? (
              <p className="rounded-admin border border-dashed border-admin-border px-4 py-6 text-center text-sm text-admin-muted">
                Nenhuma diretoria ativa no momento.
              </p>
            ) : (
              activeDirectorates.map((directorate) =>
                renderCard(directorate, true)
              )
            )}
          </section>

          {inactiveDirectorates.length > 0 && (
            <details className="rounded-admin border border-admin-border bg-admin-surface/60 px-4 py-3">
              <summary className="cursor-pointer select-none text-sm font-semibold text-admin-muted">
                Diretorias inativas ({inactiveDirectorates.length})
              </summary>
              <div className="mt-3 space-y-3">
                {inactiveDirectorates.map((directorate) =>
                  renderCard(directorate, false)
                )}
              </div>
            </details>
          )}
        </div>
      )}

      {drawer && (
        <DirectorateEditorDrawer
          key={
            drawer.directorate
              ? `edit-${drawer.directorate.id}-${drawer.tab}`
              : "create"
          }
          directorate={drawer.directorate}
          initialTab={drawer.tab}
          members={members}
          membersUnavailable={membersUnavailable}
          permissionCatalog={permissionCatalog}
          canManage={canManage}
          isAdmin={isAdmin}
          onChanged={load}
          onClose={() => setDrawer(null)}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        title="Excluir diretoria"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nome ?? ""}"? Os vínculos com membros também serão removidos.`}
      />
    </div>
  );
}
