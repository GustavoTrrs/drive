import { useEffect, useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createDirectorate,
  updateDirectorate,
  type DirectoratePayload,
  type PermissionDefinition,
} from "@/services/directorates.service";
import type { Directorate } from "@/services/members.service";

type DirectorateConfigTabProps = {
  directorate: Directorate | null;
  permissionCatalog: PermissionDefinition[];
  canManage: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onSaved: (directorate: Directorate, created: boolean) => void;
};

type FormState = {
  nome: string;
  descricao: string;
  ordem: number;
  ativo: boolean;
  permissions: string[];
};

type PermissionRow = {
  base: string;
  label: string;
  view?: PermissionDefinition;
  manage?: PermissionDefinition;
};

const fieldClasses =
  "h-11 rounded-admin border-admin-border bg-admin-surface px-3 text-sm text-admin-text placeholder:text-admin-muted focus-visible:border-admin-accent focus-visible:ring-admin-accent/20";

function toForm(directorate: Directorate | null): FormState {
  return {
    nome: directorate?.nome ?? "",
    descricao: directorate?.descricao ?? "",
    ordem: directorate?.ordem ?? 0,
    ativo: directorate?.ativo ?? true,
    permissions: [...(directorate?.permissions ?? [])].sort(),
  };
}

function permissionsKey(permissions: string[]) {
  return [...new Set(permissions)].sort().join("|");
}

function labelFrom(permission: PermissionDefinition) {
  const cleaned = permission.label.replace(
    /^(visualizar|gerenciar|acessar)\s+/i,
    ""
  );
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function buildPermissionGroups(catalog: PermissionDefinition[]) {
  const groups = new Map<string, Map<string, PermissionRow>>();

  for (const permission of catalog) {
    const action =
      permission.action === "VIEW" || permission.action === "MANAGE"
        ? permission.action
        : null;
    const base =
      action && permission.code.endsWith(`_${action}`)
        ? permission.code.slice(0, -(action.length + 1))
        : permission.code;

    const rows = groups.get(permission.group) ?? new Map<string, PermissionRow>();
    const row = rows.get(base) ?? {
      base,
      label: labelFrom(permission),
    };

    if (action === "VIEW") row.view = permission;
    if (action === "MANAGE") row.manage = permission;

    rows.set(base, row);
    groups.set(permission.group, rows);
  }

  return [...groups.entries()].map(([group, rows]) => ({
    group,
    rows: [...rows.values()],
  }));
}

export function DirectorateConfigTab({
  directorate,
  permissionCatalog,
  canManage,
  onDirtyChange,
  onSaved,
}: DirectorateConfigTabProps) {
  const initial = useMemo(() => toForm(directorate), [directorate]);
  const [form, setForm] = useState<FormState>(initial);
  const [baseline, setBaseline] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const dirty =
    form.nome !== baseline.nome ||
    form.descricao !== baseline.descricao ||
    form.ordem !== baseline.ordem ||
    form.ativo !== baseline.ativo ||
    permissionsKey(form.permissions) !== permissionsKey(baseline.permissions);

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  const groups = useMemo(
    () => buildPermissionGroups(permissionCatalog),
    [permissionCatalog]
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    if (!normalizedSearch) return groups;
    return groups
      .map(({ group, rows }) => ({
        group,
        rows: rows.filter(
          (row) =>
            row.label.toLowerCase().includes(normalizedSearch) ||
            row.base.toLowerCase().includes(normalizedSearch) ||
            group.toLowerCase().includes(normalizedSearch)
        ),
      }))
      .filter((entry) => entry.rows.length > 0);
  }, [groups, normalizedSearch]);

  const selectedModules = useMemo(() => {
    const selected = new Set(form.permissions);
    return groups.filter(({ rows }) =>
      rows.some(
        (row) =>
          (row.view && selected.has(row.view.code)) ||
          (row.manage && selected.has(row.manage.code))
      )
    ).length;
  }, [form.permissions, groups]);

  const catalogByCode = useMemo(
    () => new Map(permissionCatalog.map((item) => [item.code, item])),
    [permissionCatalog]
  );

  function reset() {
    setForm(baseline);
    setSearch("");
  }

  function togglePermission(
    permission: PermissionDefinition,
    checked: boolean
  ) {
    setForm((current) => {
      const permissions = new Set(current.permissions);

      if (checked) {
        permissions.add(permission.code);
        if (permission.action === "MANAGE") {
          const viewCode = permission.code.replace(/_MANAGE$/, "_VIEW");
          if (catalogByCode.has(viewCode)) permissions.add(viewCode);
        }
      } else {
        permissions.delete(permission.code);
        if (permission.action === "VIEW") {
          permissions.delete(permission.code.replace(/_VIEW$/, "_MANAGE"));
        }
      }

      return { ...current, permissions: [...permissions] };
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage) return;

    if (!form.nome.trim()) {
      toast.error("Informe o nome da diretoria.");
      return;
    }

    setSaving(true);
    try {
      const payload: DirectoratePayload = {
        nome: form.nome.trim(),
        descricao: form.descricao.trim(),
        ordem: Number.isFinite(form.ordem) ? form.ordem : 0,
        ativo: form.ativo,
        permissions: form.permissions,
      };

      const saved = directorate
        ? await updateDirectorate(directorate.id, payload)
        : await createDirectorate(payload);

      const next = toForm(saved);
      setForm(next);
      setBaseline(next);
      toast.success(
        directorate ? "Diretoria atualizada." : "Diretoria criada."
      );
      onSaved(saved, !directorate);
    } catch (error: unknown) {
      const maybe = error as { response?: { data?: { message?: string } } };
      toast.error(
        maybe.response?.data?.message ?? "Não foi possível salvar a diretoria."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-full flex-col">
      <div className="flex-1 space-y-7">
        <section>
          <h3 className="font-heading text-base font-semibold text-admin-text">
            Identificação
          </h3>
          <p className="mt-1 text-xs leading-5 text-admin-muted">
            Nome, descrição e posição da diretoria na listagem.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_120px]">
            <div>
              <Label
                htmlFor="diretoria-nome"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Nome
              </Label>
              <Input
                id="diretoria-nome"
                value={form.nome}
                onChange={(event) =>
                  setForm({ ...form, nome: event.target.value })
                }
                placeholder="Ex: Comercial"
                disabled={saving || !canManage}
                className={fieldClasses}
              />
            </div>
            <div>
              <Label
                htmlFor="diretoria-ordem"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Ordem
              </Label>
              <Input
                id="diretoria-ordem"
                type="number"
                min={0}
                value={form.ordem}
                onChange={(event) =>
                  setForm({ ...form, ordem: Number(event.target.value) })
                }
                disabled={saving || !canManage}
                className={fieldClasses}
              />
            </div>
            <div className="sm:col-span-2">
              <Label
                htmlFor="diretoria-descricao"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Descrição
              </Label>
              <Input
                id="diretoria-descricao"
                value={form.descricao}
                onChange={(event) =>
                  setForm({ ...form, descricao: event.target.value })
                }
                placeholder="Área de atuação da diretoria"
                maxLength={255}
                disabled={saving || !canManage}
                className={fieldClasses}
              />
            </div>
          </div>

          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-admin-text">
            <Checkbox
              checked={form.ativo}
              disabled={saving || !canManage}
              onCheckedChange={(checked) =>
                setForm({ ...form, ativo: checked === true })
              }
            />
            Diretoria ativa
          </label>
        </section>

        <section className="border-t border-admin-border pt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-heading text-base font-semibold text-admin-text">
                Permissões
              </h3>
              <p className="mt-1 text-xs leading-5 text-admin-muted">
                Marque “Ver” para liberar a aba e “Gerenciar” para permitir
                criar, editar e excluir. Gerenciar já libera Ver.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-surface-soft px-2.5 py-1 text-xs font-semibold text-admin-muted">
              <ShieldCheck className="size-3.5 text-admin-accent" />
              {selectedModules} módulo{selectedModules === 1 ? "" : "s"} liberado
              {selectedModules === 1 ? "" : "s"}
            </span>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar permissão ou módulo..."
              className={`${fieldClasses} pl-9`}
              aria-label="Buscar permissão"
            />
          </div>

          <div className="mt-4 space-y-3">
            {filteredGroups.length === 0 ? (
              <p className="rounded-admin border border-dashed border-admin-border px-4 py-6 text-center text-sm text-admin-muted">
                Nenhuma permissão encontrada para “{search}”.
              </p>
            ) : (
              filteredGroups.map(({ group, rows }) => (
                <div
                  key={group}
                  className="overflow-hidden rounded-admin border border-admin-border"
                >
                  <div className="flex items-center justify-between gap-2 bg-admin-surface-soft px-3 py-2">
                    <p className="text-sm font-semibold text-admin-text">
                      {group}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-admin-muted">
                      {rows.filter(
                        (row) =>
                          (row.view &&
                            form.permissions.includes(row.view.code)) ||
                          (row.manage &&
                            form.permissions.includes(row.manage.code))
                      ).length}
                      /{rows.length}
                    </p>
                  </div>

                  <div className="divide-y divide-admin-border">
                    <div className="grid grid-cols-[minmax(0,1fr)_56px_80px] gap-2 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-admin-muted">
                      <span>Recurso</span>
                      <span className="text-center">Ver</span>
                      <span className="text-center">Gerenciar</span>
                    </div>

                    {rows.map((row) => (
                      <div
                        key={row.base}
                        className="grid grid-cols-[minmax(0,1fr)_56px_80px] items-center gap-2 px-3 py-2"
                      >
                        <span
                          className="min-w-0 truncate text-sm text-admin-text"
                          title={row.view?.code ?? row.manage?.code}
                        >
                          {row.label}
                        </span>
                        <span className="flex justify-center">
                          {row.view ? (
                            <Checkbox
                              aria-label={`${row.label} — ver`}
                              checked={form.permissions.includes(row.view.code)}
                              disabled={saving || !canManage}
                              onCheckedChange={(checked) =>
                                togglePermission(row.view!, checked === true)
                              }
                            />
                          ) : (
                            <span className="text-[10px] text-admin-muted">—</span>
                          )}
                        </span>
                        <span className="flex justify-center">
                          {row.manage ? (
                            <Checkbox
                              aria-label={`${row.label} — gerenciar`}
                              checked={form.permissions.includes(
                                row.manage.code
                              )}
                              disabled={saving || !canManage}
                              onCheckedChange={(checked) =>
                                togglePermission(row.manage!, checked === true)
                              }
                            />
                          ) : (
                            <span className="text-[10px] text-admin-muted">—</span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {canManage ? (
        <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-6 flex items-center justify-end gap-2 border-t border-admin-border bg-admin-surface px-5 py-4">
          {dirty && (
            <Button
              type="button"
              variant="outline"
              onClick={reset}
              disabled={saving}
              className="border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
            >
              Descartar
            </Button>
          )}
          <Button
            type="submit"
            disabled={saving || (!!directorate && !dirty)}
            className="bg-brand-violet text-white hover:bg-brand-magenta"
          >
            {saving
              ? "Salvando..."
              : directorate
                ? "Salvar alterações"
                : "Criar diretoria"}
          </Button>
        </div>
      ) : (
        <p className="mt-6 rounded-admin border border-admin-border bg-admin-surface-soft px-4 py-3 text-xs text-admin-muted">
          Você tem acesso apenas para visualizar as configurações desta
          diretoria.
        </p>
      )}
    </form>
  );
}
