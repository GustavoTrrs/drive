import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  getDirectorateMembers,
  updateDirectorateMembers,
  type DirectorateMember,
  type DirectorateMemberRole,
} from "@/services/directorates.service";
import type { MemberAdminBackend } from "@/services/members.service";

type DirectorateMembersTabProps = {
  directorateId: number | null;
  members: MemberAdminBackend[];
  membersUnavailable?: boolean;
  canManage: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onSaved: () => void;
};

type MemberOption = {
  id: number;
  nome: string;
  email: string;
  cargo: string;
};

function snapshot(
  selectedIds: number[],
  roles: Record<number, DirectorateMemberRole>
) {
  const sorted = [...new Set(selectedIds)].sort((a, b) => a - b);
  return `${sorted.join(",")}|${sorted
    .map((id) => `${id}:${roles[id] ?? "MEMBRO"}`)
    .join(",")}`;
}

export function DirectorateMembersTab({
  directorateId,
  members,
  membersUnavailable = false,
  canManage,
  onDirtyChange,
  onSaved,
}: DirectorateMembersTabProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [roles, setRoles] = useState<
    Record<number, DirectorateMemberRole>
  >({});
  const [apiMembers, setApiMembers] = useState<DirectorateMember[]>([]);
  const [baseline, setBaseline] = useState(
    snapshot([], {}) as string
  );
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const currentSnapshot = useMemo(
    () => snapshot(selectedIds, roles),
    [selectedIds, roles]
  );
  const dirty = currentSnapshot !== baseline;
  const loading = directorateId != null && loadedId !== directorateId;

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (!directorateId) return;

    let active = true;
    getDirectorateMembers(directorateId)
      .then((items) => {
        if (!active) return;
        const ids = items.map((item) => item.memberId);
        const nextRoles = Object.fromEntries(
          items.map((item) => [item.memberId, item.papel])
        ) as Record<number, DirectorateMemberRole>;
        setApiMembers(items);
        setSelectedIds(ids);
        setRoles(nextRoles);
        setBaseline(snapshot(ids, nextRoles));
      })
      .catch(() => {
        if (active) toast.error("Erro ao carregar os membros da diretoria.");
      })
      .finally(() => {
        if (active) setLoadedId(directorateId);
      });

    return () => {
      active = false;
    };
  }, [directorateId]);

  const memberOptions = useMemo<MemberOption[]>(() => {
    if (members.length > 0) {
      return members.map((member) => ({
        id: member.id,
        nome: member.nome,
        email: member.email,
        cargo: member.cargo ?? "",
      }));
    }
    return apiMembers.map((member) => ({
      id: member.memberId,
      nome: member.nome,
      email: member.email,
      cargo: "",
    }));
  }, [apiMembers, members]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return memberOptions
      .filter((member) => {
        if (!query) return true;
        return (
          member.nome.toLowerCase().includes(query) ||
          member.email.toLowerCase().includes(query) ||
          member.cargo.toLowerCase().includes(query)
        );
      })
      .sort((first, second) => {
        const firstSelected = selectedIds.includes(first.id) ? 0 : 1;
        const secondSelected = selectedIds.includes(second.id) ? 0 : 1;
        return (
          firstSelected - secondSelected ||
          first.nome.localeCompare(second.nome, "pt-BR")
        );
      });
  }, [memberOptions, search, selectedIds]);

  const visibleIds = filteredMembers.map((member) => member.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  function toggleMember(memberId: number, checked: boolean) {
    setSelectedIds((current) =>
      checked
        ? [...new Set([...current, memberId])]
        : current.filter((id) => id !== memberId)
    );
    if (checked) {
      setRoles((current) => ({
        ...current,
        [memberId]: current[memberId] ?? "MEMBRO",
      }));
    }
  }

  function selectVisible() {
    setSelectedIds((current) => [...new Set([...current, ...visibleIds])]);
    setRoles((current) => {
      const next = { ...current };
      for (const id of visibleIds) next[id] = next[id] ?? "MEMBRO";
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  async function save() {
    if (!directorateId) return;
    setSaving(true);
    try {
      await updateDirectorateMembers(
        directorateId,
        selectedIds.map((memberId) => ({
          memberId,
          papel: roles[memberId] ?? "MEMBRO",
        }))
      );
      setBaseline(currentSnapshot);
      toast.success("Membros atualizados.");
      onSaved();
    } catch (error: unknown) {
      const maybe = error as { response?: { data?: { message?: string } } };
      toast.error(
        maybe.response?.data?.message ?? "Erro ao atualizar os membros."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!directorateId) {
    return (
      <div className="rounded-admin border border-dashed border-admin-border px-5 py-10 text-center">
        <Users className="mx-auto size-7 text-admin-accent" />
        <p className="mt-3 font-heading text-base font-semibold text-admin-text">
          Salve a diretoria primeiro
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-admin-muted">
          Depois de criar a diretoria, esta aba libera a associação de membros e
          os papéis de membro ou diretor.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-admin-muted">
        <Loader2 className="size-4 animate-spin" />
        Carregando membros...
      </p>
    );
  }

  const selectedCount = selectedIds.length;
  const directorCount = selectedIds.filter(
    (id) => (roles[id] ?? "MEMBRO") === "DIRETOR"
  ).length;

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-base font-semibold text-admin-text">
              Membros da diretoria
            </h3>
            <p className="mt-1 text-xs leading-5 text-admin-muted">
              Marque quem faz parte da diretoria e defina quem é membro ou
              diretor. O papel influencia o acesso às pastas.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-surface-soft px-2.5 py-1 text-xs font-semibold text-admin-muted">
            <Users className="size-3.5 text-admin-accent" />
            {selectedCount} selecionado{selectedCount === 1 ? "" : "s"}
            {directorCount > 0
              ? ` · ${directorCount} diretor${directorCount === 1 ? "" : "es"}`
              : ""}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nome, e-mail ou cargo..."
              className="h-10 rounded-admin border-admin-border bg-admin-surface pl-9 text-sm text-admin-text placeholder:text-admin-muted focus-visible:border-admin-accent focus-visible:ring-admin-accent/20"
              aria-label="Buscar membro"
            />
          </div>
          {canManage && !membersUnavailable && (
            <div className="flex shrink-0 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={allVisibleSelected ? clearSelection : selectVisible}
                disabled={saving || visibleIds.length === 0}
                className="h-10 border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
              >
                {allVisibleSelected ? "Limpar seleção" : "Selecionar visíveis"}
              </Button>
            </div>
          )}
        </div>

        {membersUnavailable && (
          <p className="mt-3 rounded-admin border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            Sua conta não tem acesso à lista completa de membros. Você pode
            revisar e salvar os vínculos atuais, mas não adicionar novos.
          </p>
        )}

        {memberOptions.length === 0 ? (
          <p className="mt-4 rounded-admin border border-dashed border-admin-border px-4 py-8 text-center text-sm text-admin-muted">
            {membersUnavailable
              ? "Não foi possível carregar a lista de membros."
              : "Nenhum membro cadastrado."}
          </p>
        ) : filteredMembers.length === 0 ? (
          <p className="mt-4 rounded-admin border border-dashed border-admin-border px-4 py-8 text-center text-sm text-admin-muted">
            Nenhum membro encontrado para “{search}”.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2 lg:grid-cols-2">
            {filteredMembers.map((member) => {
              const checked = selectedIds.includes(member.id);
              const role = roles[member.id] ?? "MEMBRO";

              return (
                <div
                  key={member.id}
                  className={`rounded-admin border px-3 py-3 transition-colors ${
                    checked
                      ? "border-admin-accent bg-admin-sidebar-active"
                      : "border-admin-border bg-admin-surface hover:border-admin-accent/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={`diretoria-member-${member.id}`}
                      checked={checked}
                      disabled={saving || !canManage}
                      onCheckedChange={(state) =>
                        toggleMember(member.id, state === true)
                      }
                      className="mt-0.5"
                    />
                    <label
                      htmlFor={`diretoria-member-${member.id}`}
                      className={
                        canManage ? "min-w-0 flex-1 cursor-pointer" : "min-w-0 flex-1"
                      }
                    >
                      <span className="block truncate text-sm font-semibold text-admin-text">
                        {member.nome}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-admin-muted">
                        {member.cargo || member.email}
                      </span>
                    </label>
                  </div>

                  {checked && (
                    <div
                      role="group"
                      aria-label={`Papel de ${member.nome}`}
                      className="mt-2 inline-flex rounded-admin border border-admin-border bg-admin-surface p-0.5"
                    >
                      {(["MEMBRO", "DIRETOR"] as const).map((option) => {
                        const active = role === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={active}
                            disabled={saving || !canManage}
                            onClick={() =>
                              setRoles((current) => ({
                                ...current,
                                [member.id]: option,
                              }))
                            }
                            className={`rounded-[2px] px-3 py-1 text-xs font-semibold transition-colors ${
                              active
                                ? "bg-brand-violet text-white"
                                : "text-admin-muted hover:text-admin-text"
                            }`}
                          >
                            {option === "MEMBRO" ? "Membro" : "Diretor"}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {canManage && (
        <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-6 flex items-center justify-between gap-3 border-t border-admin-border bg-admin-surface px-5 py-4">
          <p className="text-xs text-admin-muted">
            {selectedCount} de {memberOptions.length} membro
            {memberOptions.length === 1 ? "" : "s"} nesta diretoria
          </p>
          <Button
            type="button"
            onClick={() => void save()}
            disabled={saving || !dirty}
            className="bg-brand-violet text-white hover:bg-brand-magenta"
          >
            {saving ? "Salvando..." : "Salvar membros"}
          </Button>
        </div>
      )}
    </div>
  );
}
