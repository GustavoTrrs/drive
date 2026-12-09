import { useCallback, useState } from "react";
import {
  FolderOpen,
  Settings2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AdminDrawer } from "@/components/admin/AdminDrawer";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PermissionDefinition } from "@/services/directorates.service";
import type {
  Directorate,
  MemberAdminBackend,
} from "@/services/members.service";
import { DirectorateConfigTab } from "./DirectorateConfigTab";
import { DirectorateFolderAccessEditor } from "./DirectorateFolderAccessEditor";
import { DirectorateMembersTab } from "./DirectorateMembersTab";

export type DirectorateTab = "config" | "members" | "folders";

type DirectorateEditorDrawerProps = {
  directorate: Directorate | null;
  initialTab?: DirectorateTab;
  members: MemberAdminBackend[];
  membersUnavailable?: boolean;
  permissionCatalog: PermissionDefinition[];
  canManage: boolean;
  isAdmin: boolean;
  onChanged: () => void | Promise<void>;
  onClose: () => void;
};

type DirtyState = Record<DirectorateTab, boolean>;

const TABS: Array<{ id: DirectorateTab; label: string; icon: LucideIcon }> = [
  { id: "config", label: "Configurações", icon: Settings2 },
  { id: "members", label: "Membros", icon: Users },
  { id: "folders", label: "Acesso às pastas", icon: FolderOpen },
];

export function DirectorateEditorDrawer({
  directorate,
  initialTab = "config",
  members,
  membersUnavailable = false,
  permissionCatalog,
  canManage,
  isAdmin,
  onChanged,
  onClose,
}: DirectorateEditorDrawerProps) {
  const [current, setCurrent] = useState<Directorate | null>(directorate);
  const [activeTab, setActiveTab] = useState<DirectorateTab>(initialTab);
  const [mountedTabs, setMountedTabs] = useState<Set<DirectorateTab>>(
    () => new Set([initialTab])
  );
  const [dirty, setDirty] = useState<DirtyState>({
    config: false,
    members: false,
    folders: false,
  });
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const dirtyAny = dirty.config || dirty.members || dirty.folders;

  function activateTab(tab: DirectorateTab) {
    setActiveTab(tab);
    setMountedTabs((currentMounted) => {
      if (currentMounted.has(tab)) return currentMounted;
      const next = new Set(currentMounted);
      next.add(tab);
      return next;
    });
  }

  const setConfigDirty = useCallback((value: boolean) => {
    setDirty((currentDirty) =>
      currentDirty.config === value
        ? currentDirty
        : { ...currentDirty, config: value }
    );
  }, []);

  const setMembersDirty = useCallback((value: boolean) => {
    setDirty((currentDirty) =>
      currentDirty.members === value
        ? currentDirty
        : { ...currentDirty, members: value }
    );
  }, []);

  const setFoldersDirty = useCallback((value: boolean) => {
    setDirty((currentDirty) =>
      currentDirty.folders === value
        ? currentDirty
        : { ...currentDirty, folders: value }
    );
  }, []);

  function requestClose() {
    if (dirtyAny) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  }

  function handleConfigSaved(saved: Directorate, created: boolean) {
    setCurrent(saved);
    void onChanged();
    if (created) activateTab("members");
  }

  function handleTabSaved() {
    void onChanged();
  }

  return (
    <>
      <AdminDrawer
        isOpen
        onClose={requestClose}
        title={current?.nome ?? "Nova diretoria"}
        subtitle={
          current ? (
            <span className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                  current.ativo
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                    : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                )}
              >
                {current.ativo ? "Ativa" : "Inativa"}
              </span>
              <span className="text-xs text-admin-muted">/{current.slug}</span>
              {dirtyAny && (
                <span className="text-xs font-medium text-amber-600 dark:text-amber-300">
                  Alterações não salvas
                </span>
              )}
            </span>
          ) : (
            <span className="flex flex-wrap items-center gap-2">
              Preencha os dados e as permissões iniciais da diretoria.
              {dirtyAny && (
                <span className="text-xs font-medium text-amber-600 dark:text-amber-300">
                  Alterações não salvas
                </span>
              )}
            </span>
          )
        }
      >
        <div
          role="tablist"
          aria-label="Seções da diretoria"
          className="sticky top-0 z-10 -mx-5 -mt-5 mb-5 flex flex-wrap gap-1 border-b border-admin-border bg-admin-surface px-5 sm:flex-nowrap sm:overflow-x-auto"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            const tabDirty = dirty[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => activateTab(tab.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "border-admin-accent text-admin-text"
                    : "border-transparent text-admin-muted hover:text-admin-text"
                )}
              >
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-admin-accent" : "text-admin-muted"
                  )}
                />
                {tab.label}
                {tabDirty && (
                  <span
                    aria-label="Alterações não salvas"
                    className="size-1.5 rounded-full bg-amber-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className={activeTab === "config" ? "block" : "hidden"}>
          <DirectorateConfigTab
            directorate={current}
            permissionCatalog={permissionCatalog}
            canManage={canManage}
            onDirtyChange={setConfigDirty}
            onSaved={handleConfigSaved}
          />
        </div>

        {mountedTabs.has("members") && (
          <div className={activeTab === "members" ? "block" : "hidden"}>
            <DirectorateMembersTab
              directorateId={current?.id ?? null}
              members={members}
              membersUnavailable={membersUnavailable}
              canManage={canManage}
              onDirtyChange={setMembersDirty}
              onSaved={handleTabSaved}
            />
          </div>
        )}

        {mountedTabs.has("folders") && (
          <div className={activeTab === "folders" ? "block" : "hidden"}>
            <DirectorateFolderAccessEditor
              directorateId={current?.id ?? null}
              canEdit={isAdmin}
              onDirtyChange={setFoldersDirty}
              onSaved={handleTabSaved}
            />
          </div>
        )}
      </AdminDrawer>

      <Modal
        isOpen={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        title="Descartar alterações?"
        width="md"
      >
        <p className="text-sm leading-6 text-brand-950/80 dark:text-white/80">
          Há alterações não salvas nesta diretoria. Se você fechar agora, essas
          mudanças serão perdidas.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmDiscard(false)}
            className="border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
          >
            Continuar editando
          </Button>
          <Button
            type="button"
            onClick={() => {
              setConfirmDiscard(false);
              onClose();
            }}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            Descartar e fechar
          </Button>
        </div>
      </Modal>
    </>
  );
}
