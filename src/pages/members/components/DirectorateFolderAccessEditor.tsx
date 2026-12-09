import { useEffect, useMemo, useRef, useState } from "react";
import { FolderOpen, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  getDirectorateFolderPermissions,
  updateDirectorateFolderPermissions,
  type DirectorateFolderPermission,
  type RolePermission,
} from "@/services/files.service";

type Role = "membro" | "diretor";

type Draft = Record<number, { membro: RolePermission; diretor: RolePermission }>;

type TreeNode = {
  folder: DirectorateFolderPermission;
  depth: number;
};

type DirectorateFolderAccessEditorProps = {
  directorateId: number | null;
  canEdit: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onSaved: () => void;
};

const ORIGIN_LABELS: Record<string, string> = {
  PROPRIA: "Definido aqui",
  PAI: "Herdado do pai",
  ESCOPO: "Padrão do escopo",
};

const FIELDS = ["ver", "gerenciar", "excluir"] as const;

function copyRole(role: RolePermission): RolePermission {
  return { ver: role.ver, gerenciar: role.gerenciar, excluir: role.excluir };
}

function emptyRole(): RolePermission {
  return { ver: false, gerenciar: false, excluir: false };
}

function buildDraft(folders: DirectorateFolderPermission[]): Draft {
  const draft: Draft = {};
  for (const folder of folders) {
    draft[folder.folderId] = {
      membro: copyRole(folder.membro),
      diretor: copyRole(folder.diretor),
    };
  }
  return draft;
}

function buildTree(folders: DirectorateFolderPermission[]): TreeNode[] {
  const byParent = new Map<number | null, DirectorateFolderPermission[]>();
  for (const folder of folders) {
    const key = folder.parentId ?? null;
    const list = byParent.get(key) ?? [];
    list.push(folder);
    byParent.set(key, list);
  }

  const rows: TreeNode[] = [];
  const seen = new Set<number>();

  function visit(parentId: number | null, depth: number) {
    for (const folder of byParent.get(parentId) ?? []) {
      if (seen.has(folder.folderId)) continue;
      seen.add(folder.folderId);
      rows.push({ folder, depth });
      visit(folder.folderId, depth + 1);
    }
  }

  visit(null, 0);

  // Pastas cujo pai nao veio na resposta nao podem sumir da tela.
  for (const folder of folders) {
    if (!seen.has(folder.folderId)) {
      rows.push({ folder, depth: 0 });
    }
  }

  return rows;
}

export function DirectorateFolderAccessEditor({
  directorateId,
  canEdit,
  onDirtyChange,
  onSaved,
}: DirectorateFolderAccessEditorProps) {
  const [folders, setFolders] = useState<DirectorateFolderPermission[]>([]);
  const [draft, setDraft] = useState<Draft>({});
  const [dirty, setDirty] = useState<Set<number>>(new Set());
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const rowRefs = useRef(new Map<number, HTMLDivElement>());

  const loading = directorateId != null && loadedId !== directorateId && !error;

  useEffect(() => {
    onDirtyChange(dirty.size > 0);
  }, [dirty, onDirtyChange]);

  function applyFolders(data: DirectorateFolderPermission[]) {
    setFolders(data);
    setDraft(buildDraft(data));
    setDirty(new Set());
  }

  function load() {
    if (!directorateId) return Promise.resolve();
    setError(false);
    setLoadedId(null);
    return getDirectorateFolderPermissions(directorateId)
      .then((data) => applyFolders(data))
      .catch(() => setError(true))
      .finally(() => setLoadedId(directorateId));
  }

  useEffect(() => {
    if (!directorateId) return;

    let active = true;
    getDirectorateFolderPermissions(directorateId)
      .then((data) => {
        if (!active) return;
        setFolders(data);
        setDraft(buildDraft(data));
        setDirty(new Set());
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoadedId(directorateId);
      });

    return () => {
      active = false;
    };
  }, [directorateId]);

  useEffect(() => {
    if (highlightId == null) return;
    const element = rowRefs.current.get(highlightId);
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
    const timer = window.setTimeout(() => setHighlightId(null), 2500);
    return () => window.clearTimeout(timer);
  }, [highlightId]);

  const byId = useMemo(
    () => new Map(folders.map((folder) => [folder.folderId, folder])),
    [folders]
  );

  const rows = useMemo(() => buildTree(folders), [folders]);

  const visibleIds = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return null;

    const ids = new Set<number>();
    for (const folder of folders) {
      if (
        !folder.nome.toLowerCase().includes(query) &&
        !folder.caminho.toLowerCase().includes(query)
      ) {
        continue;
      }

      let current: DirectorateFolderPermission | undefined = folder;
      const visited = new Set<number>();
      while (current && !visited.has(current.folderId)) {
        visited.add(current.folderId);
        ids.add(current.folderId);
        current =
          current.parentId != null ? byId.get(current.parentId) : undefined;
      }
    }
    return ids;
  }, [byId, folders, search]);

  const visibleRows = useMemo(
    () =>
      visibleIds
        ? rows.filter((row) => visibleIds.has(row.folder.folderId))
        : rows,
    [rows, visibleIds]
  );

  function parentAllows(folder: DirectorateFolderPermission) {
    if (folder.parentId == null) return true;
    const parent = byId.get(folder.parentId);
    if (!parent) return true;

    const parentDraft = draft[parent.folderId];
    if (parentDraft) {
      return parentDraft.membro.ver || parentDraft.diretor.ver;
    }
    return parent.membro.ver || parent.diretor.ver;
  }

  function change(
    folderId: number,
    role: Role,
    field: keyof RolePermission,
    checked: boolean
  ) {
    setDraft((current) => {
      const folder = current[folderId] ?? {
        membro: emptyRole(),
        diretor: emptyRole(),
      };
      const nextRole = { ...folder[role], [field]: checked };

      if (field === "ver" && !checked) {
        nextRole.gerenciar = false;
        nextRole.excluir = false;
      }
      if (field !== "ver" && checked) {
        nextRole.ver = true;
      }

      return {
        ...current,
        [folderId]: { ...folder, [role]: nextRole },
      };
    });
    setDirty((current) => new Set(current).add(folderId));
  }

  async function save() {
    if (!directorateId || dirty.size === 0) return;
    setSaving(true);
    try {
      const payload = [...dirty].map((folderId) => ({
        folderId,
        membro: draft[folderId]?.membro ?? emptyRole(),
        diretor: draft[folderId]?.diretor ?? emptyRole(),
      }));
      const updated = await updateDirectorateFolderPermissions(
        directorateId,
        payload
      );
      applyFolders(updated);
      toast.success("Acesso às pastas atualizado.");
      onSaved();
    } catch (error: unknown) {
      const maybe = error as { response?: { data?: { message?: string } } };
      toast.error(
        maybe.response?.data?.message ??
          "Não foi possível salvar o acesso às pastas."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!directorateId) {
    return (
      <div className="rounded-admin border border-dashed border-admin-border px-5 py-10 text-center">
        <FolderOpen className="mx-auto size-7 text-admin-accent" />
        <p className="mt-3 font-heading text-base font-semibold text-admin-text">
          Salve a diretoria primeiro
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-admin-muted">
          Depois de criar a diretoria, esta aba libera a configuração de acesso
          às pastas.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-admin-muted">
        <Loader2 className="size-4 animate-spin" />
        Carregando acesso às pastas...
      </p>
    );
  }

  if (error) {
    return (
      <div className="rounded-admin border border-red-200 bg-red-50/40 p-5 dark:border-red-500/30 dark:bg-red-500/5">
        <p className="text-sm font-medium text-red-700 dark:text-red-300">
          Não foi possível carregar o acesso às pastas.
        </p>
        <button
          type="button"
          onClick={() => void load()}
          className="mt-2 text-sm font-semibold text-admin-accent underline-offset-2 hover:underline"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1">
        <div className="flex items-start gap-2">
          <FolderOpen className="mt-0.5 size-4 shrink-0 text-admin-accent" />
          <div>
            <h3 className="font-heading text-base font-semibold text-admin-text">
              Acesso às pastas
            </h3>
            <p className="mt-1 text-xs leading-5 text-admin-muted">
              Membros só veem por padrão. Diretores gerenciam e excluem. Pastas
              herdadas mostram o que vale hoje; ao alterar, as permissões
              efetivas são materializadas antes de salvar.
            </p>
          </div>
        </div>

        {!canEdit && (
          <p className="mt-3 rounded-admin border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            Somente administradores podem alterar o acesso às pastas. Você pode
            consultar a matriz abaixo.
          </p>
        )}

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-muted" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar pasta por nome ou caminho..."
            className="h-10 rounded-admin border-admin-border bg-admin-surface pl-9 text-sm text-admin-text placeholder:text-admin-muted focus-visible:border-admin-accent focus-visible:ring-admin-accent/20"
            aria-label="Buscar pasta"
          />
        </div>

        {folders.length === 0 ? (
          <p className="mt-4 rounded-admin border border-dashed border-admin-border px-4 py-8 text-center text-sm text-admin-muted">
            Nenhuma pasta cadastrada.
          </p>
        ) : visibleRows.length === 0 ? (
          <p className="mt-4 rounded-admin border border-dashed border-admin-border px-4 py-8 text-center text-sm text-admin-muted">
            Nenhuma pasta encontrada para “{search}”.
          </p>
        ) : (
          <div className="mt-4 rounded-admin border border-admin-border sm:overflow-x-auto">
            <div className="sm:min-w-[720px]">
              <div className="hidden grid-cols-[minmax(0,1fr)_repeat(6,42px)] gap-x-2 border-b border-admin-border bg-admin-surface-soft px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-admin-muted sm:grid">
                <span />
                <span className="col-span-3 text-center">Membros</span>
                <span className="col-span-3 text-center">Diretores</span>
              </div>
              <div className="hidden grid-cols-[minmax(0,1fr)_repeat(6,42px)] gap-x-2 border-b border-admin-border bg-admin-surface-soft/60 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-admin-muted sm:grid">
                <span>Pasta</span>
                <span className="text-center">Ver</span>
                <span className="text-center">Ger.</span>
                <span className="text-center">Exc.</span>
                <span className="text-center">Ver</span>
                <span className="text-center">Ger.</span>
                <span className="text-center">Exc.</span>
              </div>

              <div className="divide-y divide-admin-border">
                {visibleRows.map(({ folder, depth }) => {
                  const folderDraft = draft[folder.folderId] ?? {
                    membro: emptyRole(),
                    diretor: emptyRole(),
                  };
                  const blocked = !parentAllows(folder);
                  const disabled = saving || !canEdit || blocked;

                  return (
                    <div
                      key={folder.folderId}
                      data-folder-id={folder.folderId}
                      data-depth={depth}
                      ref={(element) => {
                        if (element) rowRefs.current.set(folder.folderId, element);
                        else rowRefs.current.delete(folder.folderId);
                      }}
                      className={`px-3 py-2 transition-colors sm:grid sm:grid-cols-[minmax(0,1fr)_repeat(6,42px)] sm:items-center sm:gap-x-2 ${
                        highlightId === folder.folderId
                          ? "bg-amber-50 dark:bg-amber-500/10"
                          : "bg-admin-surface"
                      }`}
                    >
                      <div
                        className="flex min-w-0 items-start gap-2"
                        style={{ paddingLeft: depth * 16 }}
                      >
                        <FolderOpen className="mt-0.5 size-4 shrink-0 text-admin-muted" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-sm font-medium text-admin-text">
                              {folder.nome}
                            </p>
                            {folder.sistema && (
                              <span className="rounded-none border border-admin-border px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-admin-muted">
                                Sistema
                              </span>
                            )}
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${
                                folder.origem === "PROPRIA"
                                  ? "bg-admin-sidebar-active text-admin-accent"
                                  : "bg-admin-surface-soft text-admin-muted"
                              }`}
                            >
                              {ORIGIN_LABELS[folder.origem] ?? folder.origem}
                            </span>
                          </div>
                          <p className="truncate text-[11px] text-admin-muted">
                            {folder.caminho}
                          </p>
                          {blocked && (
                            <p className="mt-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                              Libere a pasta pai primeiro.
                              {folder.parentId != null && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSearch("");
                                    setHighlightId(folder.parentId);
                                  }}
                                  className="ml-1 underline underline-offset-2 hover:text-amber-900 dark:hover:text-amber-100"
                                >
                                  Ir para a pasta pai
                                </button>
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-0 sm:contents">
                        {(["membro", "diretor"] as const).map((role) => (
                          <div
                            key={role}
                            className="rounded-admin border border-admin-border bg-admin-surface-soft/40 px-2 py-1.5 sm:contents"
                          >
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-admin-muted sm:hidden">
                              {role === "membro" ? "Membros" : "Diretores"}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 sm:contents">
                              {FIELDS.map((field) => (
                                <span
                                  key={`${role}-${field}`}
                                  className="flex items-center gap-1.5 sm:justify-center"
                                >
                                  <span className="text-[11px] font-medium text-admin-text sm:hidden">
                                    {field === "ver"
                                      ? "Ver"
                                      : field === "gerenciar"
                                        ? "Ger."
                                        : "Exc."}
                                  </span>
                                  <Checkbox
                                    aria-label={`${folder.nome} — ${
                                      role === "membro" ? "membros" : "diretores"
                                    } — ${field}`}
                                    checked={folderDraft[role][field]}
                                    disabled={disabled}
                                    onCheckedChange={(checked) =>
                                      change(
                                        folder.folderId,
                                        role,
                                        field,
                                        checked === true
                                      )
                                    }
                                  />
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {canEdit && (
        <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-6 flex items-center justify-between gap-3 border-t border-admin-border bg-admin-surface px-5 py-4">
          <p className="text-xs text-admin-muted">
            {dirty.size === 0
              ? "Nenhuma alteração pendente."
              : `${dirty.size} pasta${dirty.size === 1 ? "" : "s"} alterada${
                  dirty.size === 1 ? "" : "s"
                }`}
          </p>
          <Button
            type="button"
            onClick={() => void save()}
            disabled={saving || dirty.size === 0}
            className="bg-brand-violet text-white hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : "Salvar acesso"}
          </Button>
        </div>
      )}
    </div>
  );
}
