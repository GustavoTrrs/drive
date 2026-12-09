import { useEffect, useState, type FormEvent } from "react";
import {
  Calculator,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Power,
  PowerOff,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ScoringTypesSection from "./ScoringTypesSection";
import TaskScoringSection from "./TaskScoringSection";
import {
  createGamificationCriterion,
  createGamificationOption,
  getGamificationCriteria,
  setGamificationCriterionActive,
  setGamificationOptionActive,
  updateGamificationCriterion,
  updateGamificationOption,
  type GamificationCriterion,
  type GamificationCriterionOption,
} from "@/services/gamification.service";

const fieldClasses =
  "h-11 rounded-admin border border-admin-border bg-admin-surface px-3 text-sm text-admin-text placeholder:text-admin-muted focus-visible:border-admin-accent focus-visible:ring-admin-accent/20 dark:border-admin-border dark:bg-admin-surface dark:text-admin-text dark:placeholder:text-admin-muted";

const textareaClasses =
  "min-h-24 rounded-admin border border-admin-border bg-admin-surface px-3 py-2 text-sm text-admin-text placeholder:text-admin-muted focus-visible:border-admin-accent focus-visible:ring-admin-accent/20 dark:border-admin-border dark:bg-admin-surface dark:text-admin-text dark:placeholder:text-admin-muted";

type CriterionForm = {
  code: string;
  name: string;
  description: string;
  active: boolean;
};

type OptionForm = {
  label: string;
  multiplier: string;
  position: string;
  active: boolean;
};

const emptyCriterion: CriterionForm = {
  code: "",
  name: "",
  description: "",
  active: true,
};

const emptyOption: OptionForm = {
  label: "",
  multiplier: "1.00",
  position: "0",
  active: true,
};

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

function formatMultiplier(value: number) {
  return Number(value).toFixed(2);
}

function sortedOptions(criterion: GamificationCriterion) {
  return [...criterion.options].sort(
    (a, b) => a.position - b.position || a.id - b.id
  );
}

export default function AdminGamificationSettingsPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("GAMIFICATION_CRITERIA_MANAGE");

  const [criteria, setCriteria] = useState<GamificationCriterion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [criterionModalOpen, setCriterionModalOpen] = useState(false);
  const [editingCriterion, setEditingCriterion] =
    useState<GamificationCriterion | null>(null);
  const [criterionForm, setCriterionForm] =
    useState<CriterionForm>(emptyCriterion);
  const [savingCriterion, setSavingCriterion] = useState(false);

  const [optionModalOpen, setOptionModalOpen] = useState(false);
  const [optionCriterion, setOptionCriterion] =
    useState<GamificationCriterion | null>(null);
  const [editingOption, setEditingOption] =
    useState<GamificationCriterionOption | null>(null);
  const [optionForm, setOptionForm] = useState<OptionForm>(emptyOption);
  const [savingOption, setSavingOption] = useState(false);

  const [busyKey, setBusyKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getGamificationCriteria(false)
      .then((data) => {
        if (!active) return;
        setCriteria(data);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          getErrorMessage(
            requestError,
            "Não foi possível carregar os parâmetros de gamificação."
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

  function openCreateCriterion() {
    setEditingCriterion(null);
    setCriterionForm(emptyCriterion);
    setCriterionModalOpen(true);
  }

  function openEditCriterion(criterion: GamificationCriterion) {
    setEditingCriterion(criterion);
    setCriterionForm({
      code: criterion.code,
      name: criterion.name,
      description: criterion.description ?? "",
      active: criterion.active,
    });
    setCriterionModalOpen(true);
  }

  function openCreateOption(criterion: GamificationCriterion) {
    setOptionCriterion(criterion);
    setEditingOption(null);
    setOptionForm(emptyOption);
    setOptionModalOpen(true);
  }

  function openEditOption(
    criterion: GamificationCriterion,
    option: GamificationCriterionOption
  ) {
    setOptionCriterion(criterion);
    setEditingOption(option);
    setOptionForm({
      label: option.label,
      multiplier: formatMultiplier(option.multiplier),
      position: String(option.position),
      active: option.active,
    });
    setOptionModalOpen(true);
  }

  async function handleCriterionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = criterionForm.name.trim();
    if (!name) {
      toast.error("Informe o nome do critério.");
      return;
    }

    const code = criterionForm.code.trim().toUpperCase();
    if (!editingCriterion && !/^[A-Z][A-Z0-9_]*$/.test(code)) {
      toast.error(
        "O código deve começar com letra e conter apenas letras, números e underscore."
      );
      return;
    }

    setSavingCriterion(true);
    try {
      if (editingCriterion) {
        await updateGamificationCriterion(editingCriterion.id, {
          name,
          description: criterionForm.description.trim() || undefined,
          active: criterionForm.active,
        });
        toast.success("Critério atualizado.");
      } else {
        await createGamificationCriterion({
          code,
          name,
          description: criterionForm.description.trim() || undefined,
        });
        toast.success("Critério criado.");
      }
      setCriterionModalOpen(false);
      setEditingCriterion(null);
      setCriterionForm(emptyCriterion);
      reload();
    } catch (requestError: unknown) {
      toast.error(getErrorMessage(requestError, "Erro ao salvar critério."));
    } finally {
      setSavingCriterion(false);
    }
  }

  async function handleOptionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!optionCriterion) return;

    const label = optionForm.label.trim();
    if (!label) {
      toast.error("Informe o rótulo da opção.");
      return;
    }

    const multiplier = Number(optionForm.multiplier.replace(",", "."));
    if (
      !Number.isFinite(multiplier) ||
      multiplier <= 0 ||
      multiplier >= 1000
    ) {
      toast.error("Informe um multiplicador maior que zero e menor que 1000.");
      return;
    }

    const position = Number(optionForm.position);
    if (!Number.isInteger(position) || position < 0) {
      toast.error("A ordem deve ser um número inteiro maior ou igual a zero.");
      return;
    }

    setSavingOption(true);
    try {
      if (editingOption) {
        await updateGamificationOption(
          optionCriterion.id,
          editingOption.id,
          {
            label,
            multiplier,
            position,
            active: optionForm.active,
          }
        );
        toast.success("Opção atualizada.");
      } else {
        await createGamificationOption(optionCriterion.id, {
          label,
          multiplier,
          position,
        });
        toast.success("Opção criada.");
      }
      setOptionModalOpen(false);
      setOptionCriterion(null);
      setEditingOption(null);
      setOptionForm(emptyOption);
      reload();
    } catch (requestError: unknown) {
      toast.error(getErrorMessage(requestError, "Erro ao salvar opção."));
    } finally {
      setSavingOption(false);
    }
  }

  async function toggleCriterion(criterion: GamificationCriterion) {
    const key = `criterion-${criterion.id}`;
    setBusyKey(key);
    try {
      const updated = await setGamificationCriterionActive(
        criterion.id,
        !criterion.active
      );
      setCriteria((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      toast.success(
        updated.active ? "Critério ativado." : "Critério desativado."
      );
    } catch (requestError: unknown) {
      toast.error(
        getErrorMessage(requestError, "Erro ao alterar o critério.")
      );
    } finally {
      setBusyKey(null);
    }
  }

  async function toggleOption(
    criterion: GamificationCriterion,
    option: GamificationCriterionOption
  ) {
    const key = `option-${criterion.id}-${option.id}`;
    setBusyKey(key);
    try {
      const updated = await setGamificationOptionActive(
        criterion.id,
        option.id,
        !option.active
      );
      setCriteria((current) =>
        current.map((item) =>
          item.id === criterion.id
            ? {
                ...item,
                options: item.options.map((currentOption) =>
                  currentOption.id === updated.id ? updated : currentOption
                ),
              }
            : item
        )
      );
      toast.success(updated.active ? "Opção ativada." : "Opção desativada.");
    } catch (requestError: unknown) {
      toast.error(getErrorMessage(requestError, "Erro ao alterar a opção."));
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-admin-accent">
            <SlidersHorizontal className="size-4" />
            Gamificação
          </span>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-admin-text sm:text-4xl">
            Parâmetros de pontuação
          </h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-admin-muted">
            Defina os tipos de pontuação, os critérios e os multiplicadores
            usados no cálculo dos pontos dos membros. Alterações aqui não
            modificam lançamentos já realizados.
          </p>
        </div>
        {canManage && (
          <Button
            onClick={openCreateCriterion}
            className="w-fit rounded-admin bg-brand-violet text-white hover:bg-brand-magenta"
          >
            <Plus className="size-4" />
            Novo critério
          </Button>
        )}
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-admin border border-admin-border bg-admin-surface-soft/60 px-4 py-3 text-sm text-admin-muted">
        <Calculator className="mt-0.5 size-5 shrink-0 text-admin-accent" />
        <p>
          Cálculo aplicado no servidor:{" "}
          <span className="font-semibold text-admin-text">
            pontos-base × complexidade × qualidade × impacto
          </span>
          . Opções inativas deixam de aparecer para novos lançamentos.
        </p>
      </div>

      <ScoringTypesSection />
      <TaskScoringSection />

      <div className="mb-4">
        <h2 className="font-heading text-lg font-semibold text-admin-text">
          Critérios e multiplicadores
        </h2>
        <p className="mt-1 text-sm text-admin-muted">
          Os três critérios abaixo compõem a fórmula de cálculo.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-admin border border-admin-border bg-admin-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-admin border border-admin-border bg-admin-surface p-10 text-center shadow-sm">
          <p className="font-heading text-lg font-semibold text-admin-text">
            Não foi possível carregar os parâmetros
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-admin-muted">
            {error}
          </p>
          <Button
            onClick={reload}
            className="mt-5 rounded-admin bg-brand-violet text-white hover:bg-brand-magenta"
          >
            Tentar novamente
          </Button>
        </div>
      ) : criteria.length === 0 ? (
        <div className="rounded-admin border border-admin-border bg-admin-surface p-10 text-center shadow-sm">
          <Layers className="mx-auto size-8 text-admin-accent" />
          <p className="mt-3 font-heading text-lg font-semibold text-admin-text">
            Nenhum critério cadastrado
          </p>
          <p className="mt-1 text-sm text-admin-muted">
            Cadastre o primeiro critério para configurar a pontuação.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {criteria.map((criterion) => {
            const options = sortedOptions(criterion);
            return (
              <section
                key={criterion.id}
                className="rounded-admin border border-admin-border bg-admin-surface shadow-sm"
              >
                <div className="flex flex-col gap-3 border-b border-admin-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-lg font-semibold text-admin-text">
                        {criterion.name}
                      </h2>
                      <span className="border border-admin-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
                        {criterion.code}
                      </span>
                      <span
                        className={
                          criterion.active
                            ? "border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                            : "border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                        }
                      >
                        {criterion.active ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    {criterion.description && (
                      <p className="mt-1 text-sm text-admin-muted">
                        {criterion.description}
                      </p>
                    )}
                  </div>

                  {canManage && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCriterion(criterion)}
                        aria-label="Editar critério"
                        title="Editar critério"
                        className="flex size-9 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-text"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCriterion(criterion)}
                        disabled={busyKey === `criterion-${criterion.id}`}
                        aria-label={
                          criterion.active
                            ? "Desativar critério"
                            : "Ativar critério"
                        }
                        title={
                          criterion.active
                            ? "Desativar critério"
                            : "Ativar critério"
                        }
                        className="flex size-9 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-text disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {busyKey === `criterion-${criterion.id}` ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : criterion.active ? (
                          <PowerOff className="size-4" />
                        ) : (
                          <Power className="size-4" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-sm font-semibold text-admin-text">
                        Opções e multiplicadores
                      </h3>
                      <p className="text-xs text-admin-muted">
                        Ordenadas pela posição definida abaixo.
                      </p>
                    </div>
                    {canManage && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openCreateOption(criterion)}
                        className="h-9 rounded-admin border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
                      >
                        <Plus className="size-4" />
                        Nova opção
                      </Button>
                    )}
                  </div>

                  {options.length === 0 ? (
                    <p className="mt-4 rounded-admin border border-dashed border-admin-border px-4 py-3 text-sm text-admin-muted">
                      Nenhuma opção cadastrada. Adicione ao menos uma para
                      permitir lançamentos com este critério.
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-admin-border">
                      {options.map((option) => (
                        <li
                          key={option.id}
                          className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-admin-text">
                              {option.label}
                            </span>
                            <span className="border border-admin-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
                              Ordem {option.position}
                            </span>
                            <span className="border border-admin-accent/30 bg-admin-sidebar-active px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-admin-accent">
                              × {formatMultiplier(option.multiplier)}
                            </span>
                            {!option.active && (
                              <span className="border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                                Inativa
                              </span>
                            )}
                          </div>

                          {canManage && (
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  openEditOption(criterion, option)
                                }
                                aria-label={`Editar opção ${option.label}`}
                                title="Editar opção"
                                className="flex size-8 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-text"
                              >
                                <Pencil className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleOption(criterion, option)
                                }
                                disabled={
                                  busyKey ===
                                  `option-${criterion.id}-${option.id}`
                                }
                                aria-label={
                                  option.active
                                    ? `Desativar opção ${option.label}`
                                    : `Ativar opção ${option.label}`
                                }
                                title={
                                  option.active
                                    ? "Desativar opção"
                                    : "Ativar opção"
                                }
                                className="flex size-8 items-center justify-center rounded-admin text-admin-muted transition-colors hover:bg-admin-surface-soft hover:text-admin-text disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {busyKey ===
                                `option-${criterion.id}-${option.id}` ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : option.active ? (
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
              </section>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={criterionModalOpen}
        onClose={() => {
          if (savingCriterion) return;
          setCriterionModalOpen(false);
          setEditingCriterion(null);
        }}
        title={editingCriterion ? "Editar critério" : "Novo critério"}
        width="lg"
      >
        <form onSubmit={handleCriterionSubmit} className="space-y-4">
          {!editingCriterion && (
            <div>
              <Label
                htmlFor="criterion-code"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Código
              </Label>
              <Input
                id="criterion-code"
                value={criterionForm.code}
                onChange={(event) =>
                  setCriterionForm({
                    ...criterionForm,
                    code: event.target.value,
                  })
                }
                placeholder="Ex: COMPLEXITY"
                maxLength={50}
                disabled={savingCriterion}
                className={fieldClasses}
              />
              <p className="mt-1.5 text-xs text-admin-muted">
                Identificador único. Use letras, números e underscore; não pode
                ser alterado depois.
              </p>
            </div>
          )}

          <div>
            <Label
              htmlFor="criterion-name"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
            >
              Nome
            </Label>
            <Input
              id="criterion-name"
              value={criterionForm.name}
              onChange={(event) =>
                setCriterionForm({
                  ...criterionForm,
                  name: event.target.value,
                })
              }
              placeholder="Ex: Complexidade"
              maxLength={150}
              disabled={savingCriterion}
              className={fieldClasses}
            />
          </div>

          <div>
            <Label
              htmlFor="criterion-description"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
            >
              Descrição
            </Label>
            <Textarea
              id="criterion-description"
              value={criterionForm.description}
              onChange={(event) =>
                setCriterionForm({
                  ...criterionForm,
                  description: event.target.value,
                })
              }
              placeholder="Explique quando este critério deve ser aplicado."
              maxLength={2000}
              disabled={savingCriterion}
              className={textareaClasses}
            />
          </div>

          {editingCriterion && (
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-admin-text">
              <Checkbox
                checked={criterionForm.active}
                disabled={savingCriterion}
                onCheckedChange={(checked) =>
                  setCriterionForm({
                    ...criterionForm,
                    active: checked === true,
                  })
                }
              />
              Critério ativo para novos lançamentos
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCriterionModalOpen(false);
                setEditingCriterion(null);
              }}
              disabled={savingCriterion}
              className="border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
            >
              <X className="size-4" />
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={savingCriterion}
              className="bg-brand-violet text-white hover:bg-brand-magenta"
            >
              {savingCriterion && <Loader2 className="size-4 animate-spin" />}
              {editingCriterion ? "Salvar alterações" : "Criar critério"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={optionModalOpen}
        onClose={() => {
          if (savingOption) return;
          setOptionModalOpen(false);
          setOptionCriterion(null);
          setEditingOption(null);
        }}
        title={editingOption ? "Editar opção" : "Nova opção"}
        width="lg"
      >
        <form onSubmit={handleOptionSubmit} className="space-y-4">
          <p className="text-sm text-admin-muted">
            Critério:{" "}
            <span className="font-semibold text-admin-text">
              {optionCriterion?.name}
            </span>
          </p>

          <div>
            <Label
              htmlFor="option-label"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
            >
              Rótulo
            </Label>
            <Input
              id="option-label"
              value={optionForm.label}
              onChange={(event) =>
                setOptionForm({
                  ...optionForm,
                  label: event.target.value,
                })
              }
              placeholder="Ex: Muito alta"
              maxLength={100}
              disabled={savingOption}
              className={fieldClasses}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor="option-multiplier"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Multiplicador
              </Label>
              <Input
                id="option-multiplier"
                type="number"
                step="0.01"
                min="0.01"
                max="999.99"
                value={optionForm.multiplier}
                onChange={(event) =>
                  setOptionForm({
                    ...optionForm,
                    multiplier: event.target.value,
                  })
                }
                disabled={savingOption}
                className={fieldClasses}
              />
            </div>
            <div>
              <Label
                htmlFor="option-position"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-admin-muted"
              >
                Ordem
              </Label>
              <Input
                id="option-position"
                type="number"
                step="1"
                min="0"
                value={optionForm.position}
                onChange={(event) =>
                  setOptionForm({
                    ...optionForm,
                    position: event.target.value,
                  })
                }
                disabled={savingOption}
                className={fieldClasses}
              />
            </div>
          </div>

          {editingOption && (
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-admin-text">
              <Checkbox
                checked={optionForm.active}
                disabled={savingOption}
                onCheckedChange={(checked) =>
                  setOptionForm({
                    ...optionForm,
                    active: checked === true,
                  })
                }
              />
              Opção ativa para novos lançamentos
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setOptionModalOpen(false);
                setOptionCriterion(null);
                setEditingOption(null);
              }}
              disabled={savingOption}
              className="border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
            >
              <X className="size-4" />
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={savingOption}
              className="bg-brand-violet text-white hover:bg-brand-magenta"
            >
              {savingOption && <Loader2 className="size-4 animate-spin" />}
              {editingOption ? "Salvar alterações" : "Criar opção"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
