import { useEffect, useState, type FormEvent } from "react";
import { Coins, Loader2, Pencil, Plus, Power, PowerOff, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createGamificationType,
  getGamificationTypes,
  setGamificationTypeActive,
  updateGamificationType,
  type GamificationType,
  type GamificationTypePurpose,
} from "@/services/gamification.service";

const fieldClasses =
  "h-11 rounded-admin border border-admin-border bg-admin-surface px-3 text-sm text-admin-text placeholder:text-admin-muted focus-visible:border-admin-accent focus-visible:ring-admin-accent/20 dark:border-admin-border dark:bg-admin-surface dark:text-admin-text dark:placeholder:text-admin-muted";

const textareaClasses =
  "min-h-24 rounded-admin border border-admin-border bg-admin-surface px-3 py-2 text-sm text-admin-text placeholder:text-admin-muted focus-visible:border-admin-accent focus-visible:ring-admin-accent/20 dark:border-admin-border dark:bg-admin-surface dark:text-admin-text dark:placeholder:text-admin-muted";

type TypeForm = {
  code: string;
  name: string;
  description: string;
  basePoints: string;
  active: boolean;
  purpose: GamificationTypePurpose;
};

const emptyType: TypeForm = {
  code: "",
  name: "",
  description: "",
  basePoints: "100.00",
  active: true,
  purpose: "MANUAL",
};

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

const purposeLabels: Record<string, string> = {
  MANUAL: "Manual",
  TASK_COMPLETION: "Tarefa concluída",
  PR_MERGED: "PR merged",
};

function formatPoints(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function ScoringTypesSection() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("GAMIFICATION_CRITERIA_MANAGE");

  const [types, setTypes] = useState<GamificationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingType, setEditingType] = useState<GamificationType | null>(null);
  const [form, setForm] = useState<TypeForm>(emptyType);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getGamificationTypes(false)
      .then((data) => {
        if (!active) return;
        setTypes(data);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          getErrorMessage(
            requestError,
            "Não foi possível carregar os tipos de pontuação."
          )
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadToken]);

  function reload() {
    setLoading(true);
    setReloadToken((token) => token + 1);
  }

  function openCreate() {
    setEditingType(null);
    setForm(emptyType);
    setModalOpen(true);
  }

  function openEdit(type: GamificationType) {
    setEditingType(type);
    setForm({
      code: type.code,
      name: type.name,
      description: type.description ?? "",
      basePoints: type.basePoints.toFixed(2),
      active: type.active,
      purpose: type.purpose,
    });
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    if (!name) {
      toast.error("Informe o nome do tipo de pontuação.");
      return;
    }

    const code = form.code.trim().toUpperCase();
    if (!editingType && !/^[A-Z][A-Z0-9_]*$/.test(code)) {
      toast.error(
        "O código deve começar com letra e conter apenas letras, números e underscore."
      );
      return;
    }

    const basePoints = Number(form.basePoints.replace(",", "."));
    if (
      !Number.isFinite(basePoints) ||
      basePoints <= 0 ||
      basePoints >= 10_000_000_000
    ) {
      toast.error("Informe uma pontuação-base maior que zero.");
      return;
    }

    setSaving(true);
    try {
      if (editingType) {
        await updateGamificationType(editingType.id, {
          name,
          description: form.description.trim() || undefined,
          basePoints,
          active: form.active,
        });
        toast.success("Tipo de pontuação atualizado.");
      } else {
        await createGamificationType({
          code,
          name,
          description: form.description.trim() || undefined,
          basePoints,
          purpose: form.purpose,
        });
        toast.success("Tipo de pontuação criado.");
      }
      setModalOpen(false);
      setEditingType(null);
      setForm(emptyType);
      reload();
    } catch (requestError: unknown) {
      toast.error(
        getErrorMessage(requestError, "Erro ao salvar tipo de pontuação.")
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggle(type: GamificationType) {
    setBusyId(type.id);
    try {
      const updated = await setGamificationTypeActive(type.id, !type.active);
      setTypes((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      toast.success(
        updated.active
          ? "Tipo de pontuação ativado."
          : "Tipo de pontuação desativado."
      );
    } catch (requestError: unknown) {
      toast.error(
        getErrorMessage(requestError, "Erro ao alterar o tipo de pontuação.")
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mb-8 rounded-admin border border-admin-border bg-admin-surface shadow-sm">
      <div className="flex flex-col gap-3 border-b border-admin-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Coins className="size-4 text-admin-accent" />
            <h2 className="font-heading text-lg font-semibold text-admin-text">
              Tipos de pontuação
            </h2>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-admin-muted">
            A pontuação-base de cada tipo é usada no cálculo dos lançamentos.
            Alterações não modificam lançamentos já realizados.
          </p>
        </div>
        {canManage && (
          <Button
            type="button"
            variant="outline"
            onClick={openCreate}
            className="h-9 w-fit rounded-admin border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
          >
            <Plus className="size-4" />
            Novo tipo
          </Button>
        )}
      </div>

      <div className="px-5 py-4">
        {loading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-admin border border-admin-border bg-admin-surface-soft/40"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-admin border border-admin-border bg-admin-surface px-4 py-6 text-center">
            <p className="text-sm text-admin-muted">{error}</p>
            <Button
              type="button"
              onClick={reload}
              className="mt-4 rounded-admin bg-brand-violet text-white hover:bg-brand-magenta"
            >
              Tentar novamente
            </Button>
          </div>
        ) : types.length === 0 ? (
          <p className="rounded-admin border border-dashed border-admin-border px-4 py-6 text-center text-sm text-admin-muted">
            Nenhum tipo de pontuação cadastrado. Crie o primeiro para definir a
            pontuação-base dos lançamentos.
          </p>
        ) : (
          <ul className="divide-y divide-admin-border">
            {types.map((type) => (
              <li
                key={type.id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-admin-text">
                    {type.name}
                  </span>
                  <span className="border border-admin-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
                    {type.code}
                  </span>
                  <span className="border border-admin-accent/30 bg-admin-sidebar-active px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-admin-accent">
                    {formatPoints(type.basePoints)} pts
                  </span>
                  <span className="border border-admin-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
                    {purposeLabels[type.purpose] ?? "Manual"}
                  </span>
                  <span
                    className={
                      type.active
                        ? "border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                    }
                  >
                    {type.active ? "Ativo" : "Inativo"}
                  </span>
                  {type.description && (
                    <span className="w-full text-xs text-admin-muted sm:w-auto">
                      {type.description}
                    </span>
                  )}
                </div>

                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(type)}
                      aria-label={`Editar tipo ${type.name}`}
                      title="Editar tipo"
                      className="flex size-8 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-text"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggle(type)}
                      disabled={busyId === type.id}
                      aria-label={
                        type.active
                          ? `Desativar tipo ${type.name}`
                          : `Ativar tipo ${type.name}`
                      }
                      title={type.active ? "Desativar tipo" : "Ativar tipo"}
                      className="flex size-8 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-text disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {busyId === type.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : type.active ? (
                        <PowerOff className="size-3.5" />
                      ) : (
                        <Power className="size-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (saving) return;
          setModalOpen(false);
          setEditingType(null);
        }}
        title={
          editingType ? "Editar tipo de pontuação" : "Novo tipo de pontuação"
        }
        width="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingType && (
            <div>
              <Label
                htmlFor="type-code"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Código
              </Label>
              <Input
                id="type-code"
                value={form.code}
                onChange={(event) =>
                  setForm({ ...form, code: event.target.value })
                }
                placeholder="Ex: PROJECTS"
                maxLength={50}
                disabled={saving}
                className={fieldClasses}
              />
              <p className="mt-1.5 text-xs text-admin-muted">
                Identificador único. Use letras, números e underscore; não pode
                ser alterado depois.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor="type-name"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Nome
              </Label>
              <Input
                id="type-name"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Ex: Projetos"
                maxLength={150}
                disabled={saving}
                className={fieldClasses}
              />
            </div>
            <div>
              <Label
                htmlFor="type-base-points"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Pontuação-base
              </Label>
              <Input
                id="type-base-points"
                type="number"
                step="0.01"
                min="0.01"
                value={form.basePoints}
                onChange={(event) =>
                  setForm({ ...form, basePoints: event.target.value })
                }
                disabled={saving}
                className={fieldClasses}
              />
            </div>
          </div>

          <div>
            <Label
              htmlFor="type-purpose"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
            >
              Finalidade
            </Label>
            <select
              id="type-purpose"
              value={form.purpose}
              onChange={(event) =>
                setForm({
                  ...form,
                  purpose: event.target.value as GamificationTypePurpose,
                })
              }
              disabled={saving || Boolean(editingType)}
              className={fieldClasses}
            >
              <option value="MANUAL">Manual</option>
              <option value="TASK_COMPLETION">Tarefa concluída</option>
              <option value="PR_MERGED">PR merged</option>
            </select>
            <p className="mt-1.5 text-xs text-admin-muted">
              Tipos de “Tarefa concluída” aparecem no quadro para escolher a
              pontuação da tarefa. A finalidade não muda depois de criada.
            </p>
          </div>

          <div>
            <Label
              htmlFor="type-description"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
            >
              Descrição
            </Label>
            <Textarea
              id="type-description"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="Explique quando este tipo deve ser aplicado."
              maxLength={2000}
              disabled={saving}
              className={textareaClasses}
            />
          </div>

          {editingType && (
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-admin-text">
              <Checkbox
                checked={form.active}
                disabled={saving}
                onCheckedChange={(checked) =>
                  setForm({ ...form, active: checked === true })
                }
              />
              Tipo ativo para novos lançamentos
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setModalOpen(false);
                setEditingType(null);
              }}
              disabled={saving}
              className="border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
            >
              <X className="size-4" />
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="bg-brand-violet text-white hover:bg-brand-magenta"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              {editingType ? "Salvar alterações" : "Criar tipo"}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
