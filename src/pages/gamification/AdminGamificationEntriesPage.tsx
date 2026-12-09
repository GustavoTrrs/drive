import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Calendar,
  CheckCircle2,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAllDirectorates } from "@/services/directorates.service";
import {
  getAllMembers,
  type Directorate,
  type MemberAdminBackend,
} from "@/services/members.service";
import {
  createScoreEntry,
  getGamificationCriteria,
  getGamificationTypes,
  getScoreEntries,
  getScoringPeriods,
  type GamificationCriterion,
  type GamificationType,
  type ScoreEntry,
  type ScoreEntryOrigin,
  type ScoringPeriod,
} from "@/services/gamification.service";
import { MemberSelectCard } from "./components/MemberSelectCard";
import { ManagePeriodsModal } from "./components/ManagePeriodsModal";
import { ScoreReversalModal } from "./components/ScoreReversalModal";
import { formatDate, formatDateTime, formatPoints } from "./gamification-utils";

function findCriterion(list: GamificationCriterion[], ...keys: string[]) {
  const upperKeys = keys.map((k) => k.toUpperCase());
  return list.find(
    (c) =>
      upperKeys.includes(c.code.toUpperCase()) ||
      upperKeys.includes(c.name.toUpperCase())
  );
}

export default function AdminGamificationEntriesPage() {
  const { user: currentUser, hasPermission } = useAuth();
  const canManage = hasPermission("GAMIFICATION_MANAGE");

  // State for periods (now called Ciclos)
  const [periods, setPeriods] = useState<ScoringPeriod[]>([]);
  const [activePeriod, setActivePeriod] = useState<ScoringPeriod | null>(null);
  const [periodsModalOpen, setPeriodsModalOpen] = useState(false);

  // State for criteria and scoring types
  const [types, setTypes] = useState<GamificationType[]>([]);
  const [criteria, setCriteria] = useState<GamificationCriterion[]>([]);

  // State for members
  const [members, setMembers] = useState<MemberAdminBackend[]>([]);
  const [directorates, setDirectorates] = useState<Directorate[]>([]);
  const [search, setSearch] = useState("");
  const [selectedDirectorateId, setSelectedDirectorateId] = useState<string>("all");
  const [selectedMember, setSelectedMember] = useState<MemberAdminBackend | null>(null);

  // State for scoring form
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [complexityOptionId, setComplexityOptionId] = useState<number | null>(null);
  const [qualityOptionId, setQualityOptionId] = useState<number | null>(null);
  const [impactOptionId, setImpactOptionId] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [enableManualAdjustment, setEnableManualAdjustment] = useState(false);
  const [manualPoints, setManualPoints] = useState<string>("");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // State for recent entries
  const [entries, setEntries] = useState<ScoreEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [origemFilter, setOrigemFilter] = useState<"" | ScoreEntryOrigin>("");
  const [reversalTarget, setReversalTarget] = useState<ScoreEntry | null>(null);

  // Initial loading
  const [loadingInitial, setLoadingInitial] = useState(true);

  async function loadData() {
    try {
      setLoadingInitial(true);
      const [periodsData, typesData, criteriaData, membersData, dirsData] =
        await Promise.all([
          getScoringPeriods(),
          getGamificationTypes(true),
          getGamificationCriteria(true),
          getAllMembers(),
          getAllDirectorates(),
        ]);

      setPeriods(periodsData.content);
      const open = periodsData.content.find((p) => p.status === "OPEN") || null;
      setActivePeriod(open);

      setTypes(typesData);
      if (typesData.length > 0) {
        setSelectedTypeId((prev) => prev ?? typesData[0].id);
      }

      setCriteria(criteriaData);
      initializeDefaultOptions(criteriaData);

      setMembers(membersData);
      setDirectorates(dirsData);

      if (open) {
        loadEntries(open.id);
      }
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
      toast.error("Erro ao carregar dados de gamificação.");
    } finally {
      setLoadingInitial(false);
    }
  }

  function initializeDefaultOptions(critList: GamificationCriterion[]) {
    const comp = findCriterion(critList, "COMPLEXITY", "COMPLEXIDADE");
    const qual = findCriterion(critList, "QUALITY", "QUALIDADE");
    const imp = findCriterion(critList, "IMPACT", "IMPACTO");

    if (comp) {
      const activeOpts = comp.options.filter((o) => o.active);
      const defaultOpt = activeOpts.find((o) => o.multiplier === 1) || activeOpts[0];
      if (defaultOpt) setComplexityOptionId((prev) => prev ?? defaultOpt.id);
    }

    if (qual) {
      const activeOpts = qual.options.filter((o) => o.active);
      const defaultOpt = activeOpts.find((o) => o.multiplier === 1) || activeOpts[0];
      if (defaultOpt) setQualityOptionId((prev) => prev ?? defaultOpt.id);
    }

    if (imp) {
      const activeOpts = imp.options.filter((o) => o.active);
      const defaultOpt = activeOpts.find((o) => o.multiplier === 1) || activeOpts[0];
      if (defaultOpt) setImpactOptionId((prev) => prev ?? defaultOpt.id);
    }
  }

  async function loadEntries(
    periodId?: number,
    origem: "" | ScoreEntryOrigin = origemFilter
  ) {
    try {
      setLoadingEntries(true);
      const res = await getScoreEntries({
        periodId,
        size: 20,
        origem: origem || undefined,
      });
      setEntries(res.content);
    } catch (err) {
      console.error("Erro ao carregar histórico:", err);
    } finally {
      setLoadingEntries(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtered members
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchSearch =
        !search.trim() ||
        m.nome.toLowerCase().includes(search.toLowerCase()) ||
        m.email.toLowerCase().includes(search.toLowerCase()) ||
        (m.cargo && m.cargo.toLowerCase().includes(search.toLowerCase()));

      const matchDir =
        selectedDirectorateId === "all" ||
        (m.directorias &&
          m.directorias.some((d) => String(d.id) === selectedDirectorateId));

      return matchSearch && matchDir;
    });
  }, [members, search, selectedDirectorateId]);

  // Selected criteria objects and multipliers (handles English and Portuguese codes)
  const complexityCriterion = useMemo(
    () => findCriterion(criteria, "COMPLEXITY", "COMPLEXIDADE"),
    [criteria]
  );
  const qualityCriterion = useMemo(
    () => findCriterion(criteria, "QUALITY", "QUALIDADE"),
    [criteria]
  );
  const impactCriterion = useMemo(
    () => findCriterion(criteria, "IMPACT", "IMPACTO"),
    [criteria]
  );

  const selectedType = types.find((t) => t.id === selectedTypeId);
  const selectedComplexity = complexityCriterion?.options.find(
    (o) => o.id === complexityOptionId
  );
  const selectedQuality = qualityCriterion?.options.find(
    (o) => o.id === qualityOptionId
  );
  const selectedImpact = impactCriterion?.options.find(
    (o) => o.id === impactOptionId
  );

  // Calculation in real-time
  const basePoints = selectedType ? selectedType.basePoints : 0;
  const compMult = selectedComplexity ? selectedComplexity.multiplier : 1;
  const qualMult = selectedQuality ? selectedQuality.multiplier : 1;
  const impMult = selectedImpact ? selectedImpact.multiplier : 1;

  const originalPoints = basePoints * compMult * qualMult * impMult;
  const effectivePoints = enableManualAdjustment
    ? parseFloat(manualPoints) || 0
    : originalPoints;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!activePeriod) {
      toast.error("Não há nenhum ciclo de pontuação aberto.");
      return;
    }

    if (!selectedMember) {
      toast.error("Selecione um membro para pontuar.");
      return;
    }

    if (currentUser?.email === selectedMember.email) {
      toast.error("Você não pode lançar pontuação para você mesmo.");
      return;
    }

    if (!selectedTypeId) {
      toast.error("Selecione o tipo de pontuação.");
      return;
    }

    if (!complexityOptionId || !qualityOptionId || !impactOptionId) {
      toast.error("Selecione as opções de Complexidade, Qualidade e Impacto.");
      return;
    }

    if (!description.trim()) {
      toast.error("Informe a descrição/justificativa da atividade.");
      return;
    }

    if (enableManualAdjustment) {
      if (isNaN(effectivePoints) || effectivePoints < 0) {
        toast.error("A pontuação efetiva ajustada deve ser um número positivo.");
        return;
      }
      if (!adjustmentReason.trim()) {
        toast.error("Informe a justificativa do ajuste manual.");
        return;
      }
    }

    try {
      setSubmitting(true);
      await createScoreEntry({
        periodId: activePeriod.id,
        memberId: selectedMember.id,
        scoringTypeId: selectedTypeId,
        basePoints,
        complexityOptionId,
        qualityOptionId,
        impactOptionId,
        effectivePoints: enableManualAdjustment ? effectivePoints : undefined,
        adjustmentReason: enableManualAdjustment
          ? adjustmentReason.trim()
          : undefined,
        description: description.trim(),
      });

      toast.success(
        `Pontuação de ${formatPoints(effectivePoints)} pts lançada com sucesso para ${selectedMember.nome}!`
      );

      // Reset form
      setDescription("");
      setEnableManualAdjustment(false);
      setManualPoints("");
      setAdjustmentReason("");
      setSelectedMember(null);

      // Refresh recent entries
      loadEntries(activePeriod.id);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Erro ao realizar lançamento de pontuação.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingInitial) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-brand-violet" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-admin-border pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-admin bg-brand-violet/10 text-brand-violet">
              <Award className="size-5" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-admin-text">
              Lançamentos & Gestão de Ciclos
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-admin-muted">
            Selecione um membro para lançar pontos e acompanhe os lançamentos do ciclo.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => setPeriodsModalOpen(true)}
            className="flex items-center gap-2 text-xs"
          >
            <Calendar className="size-4 text-brand-violet" />
            Gerenciar Ciclos
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => loadData()}
            title="Atualizar dados"
            className="size-9"
          >
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </div>

      {/* Active cycle notification bar */}
      {activePeriod ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-admin border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                Ciclo Ativo: <span className="font-bold">{activePeriod.name}</span>
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Lançamentos são válidos de {formatDate(activePeriod.startsOn)} até{" "}
                {formatDate(activePeriod.endsOn)}.
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white uppercase tracking-wider">
            Aberto
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-admin border border-amber-500/30 bg-amber-500/10 p-4 text-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-3">
            <Info className="size-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Nenhum ciclo de pontuação aberto</p>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Para lançar pontos para membros, primeiro abra um novo ciclo de vigência.
              </p>
            </div>
          </div>
          {canManage && (
            <Button
              size="sm"
              onClick={() => setPeriodsModalOpen(true)}
              className="bg-brand-violet hover:bg-brand-violet/90 text-white shrink-0"
            >
              <Plus className="mr-1.5 size-4" />
              Abrir Ciclo
            </Button>
          )}
        </div>
      )}

      {/* Scoring form section (shown when member is selected) */}
      {selectedMember && (
        <div
          id="scoring-form-section"
          className="rounded-admin border-2 border-brand-violet bg-admin-surface p-5 sm:p-7 shadow-lg shadow-brand-violet/5 space-y-6 animate-in fade-in duration-300"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-admin-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-brand-violet text-white font-heading font-bold text-lg">
                {selectedMember.nome.charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-violet">
                  Lançando Pontos Para
                </span>
                <h3 className="font-heading text-lg font-bold text-admin-text">
                  {selectedMember.nome}
                </h3>
                <p className="text-xs text-admin-muted">{selectedMember.cargo || "Membro D3"}</p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedMember(null)}
              className="self-start sm:self-center text-xs text-admin-muted hover:text-admin-text"
            >
              <X className="mr-1.5 size-3.5" />
              Trocar Membro
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Tipo de Pontuação com pontos base de 1 a 10 */}
            <div className="space-y-2.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-admin-muted">
                1. Tipo de Pontuação & Pontos Base (1 a 10 pts) <span className="text-red-500">*</span>
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {types.map((t) => {
                  const isSelected = t.id === selectedTypeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTypeId(t.id)}
                      className={`flex flex-col text-left p-3.5 rounded-admin border transition-all ${
                        isSelected
                          ? "border-brand-violet bg-brand-violet/10 ring-2 ring-brand-violet/20"
                          : "border-admin-border bg-admin-bg/50 hover:border-brand-violet/50"
                      }`}
                    >
                      <span className="font-heading font-semibold text-sm text-admin-text truncate">
                        {t.name}
                      </span>
                      <span className="mt-1 text-xs font-bold text-brand-violet">
                        {t.basePoints} pts base
                      </span>
                      {t.description && (
                        <span className="mt-1 text-[11px] text-admin-muted line-clamp-2">
                          {t.description}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Multiplicadores de Critérios */}
            <div className="space-y-2.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-admin-muted">
                2. Critérios de Avaliação (Multiplicadores) <span className="text-red-500">*</span>
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Complexidade */}
                <div className="rounded-admin border border-admin-border bg-admin-bg/40 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-admin-text uppercase tracking-wide">
                      Complexidade
                    </span>
                    <span className="font-bold text-xs text-brand-violet">
                      {compMult.toFixed(2)}x
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {complexityCriterion?.options
                      ?.filter((o) => o.active)
                      .sort((a, b) => a.position - b.position)
                      .map((opt) => {
                        const isChosen = complexityOptionId === opt.id;
                        return (
                          <div
                            key={opt.id}
                            onClick={() => setComplexityOptionId(opt.id)}
                            className={`flex items-center justify-between p-2.5 rounded-admin text-xs cursor-pointer border transition-all ${
                              isChosen
                                ? "border-brand-violet bg-brand-violet/15 text-brand-violet font-semibold ring-1 ring-brand-violet/30"
                                : "border-admin-border bg-admin-surface hover:border-brand-violet/40 hover:bg-admin-bg/50 text-admin-text"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="complexity"
                                checked={isChosen}
                                onChange={() => setComplexityOptionId(opt.id)}
                                className="size-3.5 text-brand-violet focus:ring-brand-violet cursor-pointer"
                              />
                              <span>{opt.label}</span>
                            </div>
                            <span className="font-bold">{opt.multiplier.toFixed(2)}x</span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Qualidade */}
                <div className="rounded-admin border border-admin-border bg-admin-bg/40 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-admin-text uppercase tracking-wide">
                      Qualidade
                    </span>
                    <span className="font-bold text-xs text-brand-violet">
                      {qualMult.toFixed(2)}x
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {qualityCriterion?.options
                      ?.filter((o) => o.active)
                      .sort((a, b) => a.position - b.position)
                      .map((opt) => {
                        const isChosen = qualityOptionId === opt.id;
                        return (
                          <div
                            key={opt.id}
                            onClick={() => setQualityOptionId(opt.id)}
                            className={`flex items-center justify-between p-2.5 rounded-admin text-xs cursor-pointer border transition-all ${
                              isChosen
                                ? "border-brand-violet bg-brand-violet/15 text-brand-violet font-semibold ring-1 ring-brand-violet/30"
                                : "border-admin-border bg-admin-surface hover:border-brand-violet/40 hover:bg-admin-bg/50 text-admin-text"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="quality"
                                checked={isChosen}
                                onChange={() => setQualityOptionId(opt.id)}
                                className="size-3.5 text-brand-violet focus:ring-brand-violet cursor-pointer"
                              />
                              <span>{opt.label}</span>
                            </div>
                            <span className="font-bold">{opt.multiplier.toFixed(2)}x</span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Impacto */}
                <div className="rounded-admin border border-admin-border bg-admin-bg/40 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-admin-text uppercase tracking-wide">
                      Impacto
                    </span>
                    <span className="font-bold text-xs text-brand-violet">
                      {impMult.toFixed(2)}x
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {impactCriterion?.options
                      ?.filter((o) => o.active)
                      .sort((a, b) => a.position - b.position)
                      .map((opt) => {
                        const isChosen = impactOptionId === opt.id;
                        return (
                          <div
                            key={opt.id}
                            onClick={() => setImpactOptionId(opt.id)}
                            className={`flex items-center justify-between p-2.5 rounded-admin text-xs cursor-pointer border transition-all ${
                              isChosen
                                ? "border-brand-violet bg-brand-violet/15 text-brand-violet font-semibold ring-1 ring-brand-violet/30"
                                : "border-admin-border bg-admin-surface hover:border-brand-violet/40 hover:bg-admin-bg/50 text-admin-text"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="impact"
                                checked={isChosen}
                                onChange={() => setImpactOptionId(opt.id)}
                                className="size-3.5 text-brand-violet focus:ring-brand-violet cursor-pointer"
                              />
                              <span>{opt.label}</span>
                            </div>
                            <span className="font-bold">{opt.multiplier.toFixed(2)}x</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>

            {/* Calculation Preview Card */}
            <div className="rounded-admin border border-brand-violet/40 bg-gradient-to-r from-brand-violet/10 via-brand-navy/5 to-brand-electric/10 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-violet">
                    <Sparkles className="size-4" />
                    Pré-visualização do Cálculo
                  </div>
                  <p className="text-xs text-admin-muted">
                    Base ({basePoints}) × Comp ({compMult.toFixed(2)}) × Qual ({qualMult.toFixed(2)}) × Imp ({impMult.toFixed(2)})
                  </p>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-extrabold text-brand-violet">
                    {formatPoints(effectivePoints)}
                  </span>
                  <span className="text-xs font-bold text-admin-muted uppercase">pontos</span>
                </div>
              </div>

              {enableManualAdjustment && (
                <div className="mt-3 pt-3 border-t border-brand-violet/20 flex items-center justify-between text-xs text-amber-700 dark:text-amber-300">
                  <span>Pontuação original calculada: {formatPoints(originalPoints)} pts</span>
                  <span className="font-semibold">Ajuste manual aplicado</span>
                </div>
              )}
            </div>

            {/* Manual adjustment checkbox & fields */}
            <div className="rounded-admin border border-admin-border bg-admin-bg/30 p-4 space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enable-adjustment"
                  checked={enableManualAdjustment}
                  onCheckedChange={(checked) => {
                    const isChecked = Boolean(checked);
                    setEnableManualAdjustment(isChecked);
                    if (isChecked && !manualPoints) {
                      setManualPoints(originalPoints.toFixed(2));
                    }
                  }}
                />
                <Label
                  htmlFor="enable-adjustment"
                  className="text-xs font-semibold cursor-pointer text-admin-text"
                >
                  Desejo fazer um ajuste manual nesta pontuação (opcional)
                </Label>
              </div>

              {enableManualAdjustment && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="manual-points" className="text-xs">
                      Pontuação Efetiva <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="manual-points"
                      type="number"
                      step="0.01"
                      min="0"
                      value={manualPoints}
                      onChange={(e) => setManualPoints(e.target.value)}
                      placeholder="Ex: 8.50"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="adjustment-reason" className="text-xs">
                      Justificativa do Ajuste <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="adjustment-reason"
                      value={adjustmentReason}
                      onChange={(e) => setAdjustmentReason(e.target.value)}
                      placeholder="Motivo do acréscimo ou desconto..."
                      required
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Descrição da atividade */}
            <div className="space-y-1.5">
              <Label htmlFor="score-description" className="text-xs font-semibold uppercase tracking-wider text-admin-muted">
                3. Descrição da Atividade / Entrega <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="score-description"
                placeholder="Descreva detalhadamente o que foi entregue, tarefas executadas ou resultados alcançados..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                required
              />
            </div>

            {/* Form actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedMember(null)}
                disabled={submitting}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={submitting || !activePeriod}
                className="bg-brand-violet hover:bg-brand-violet/90 text-white min-w-44"
              >
                {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                Confirmar Lançamento ({formatPoints(effectivePoints)} pts)
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Member Selection Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-admin-text flex items-center gap-2">
              <Users className="size-5 text-brand-violet" />
              Selecione o Membro para Pontuar
            </h2>
            <p className="text-xs text-admin-muted">
              Clique em um card para abrir o formulário de pontuação do membro.
            </p>
          </div>

          <span className="text-xs text-admin-muted font-medium">
            {filteredMembers.length} {filteredMembers.length === 1 ? "membro encontrado" : "membros encontrados"}
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-admin-muted" />
            <Input
              placeholder="Buscar membro por nome, cargo ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-admin-muted hover:text-admin-text"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="sm:w-64">
            <select
              value={selectedDirectorateId}
              onChange={(e) => setSelectedDirectorateId(e.target.value)}
              className="w-full h-10 rounded-admin border border-admin-border bg-admin-surface px-3 text-xs text-admin-text focus:outline-none focus:ring-1 focus:ring-brand-violet"
            >
              <option value="all">Todas as Diretorias</option>
              {directorates.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Members Big Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMembers.map((member) => {
            const isSelf = currentUser?.email === member.email;
            const isSelected = selectedMember?.id === member.id;

            return (
              <MemberSelectCard
                key={member.id}
                member={member}
                selected={isSelected}
                disabled={isSelf}
                disabledReason={isSelf ? "Você não pode pontuar a si mesmo" : undefined}
                onSelect={(m) => {
                  setSelectedMember(m);
                  window.scrollTo({ top: 120, behavior: "smooth" });
                }}
              />
            );
          })}
        </div>

        {filteredMembers.length === 0 && (
          <div className="flex flex-col items-center justify-center p-12 text-center rounded-admin border border-dashed border-admin-border bg-admin-surface/30">
            <Users className="size-10 text-admin-muted/60 mb-2" />
            <p className="text-sm font-semibold text-admin-text">Nenhum membro encontrado</p>
            <p className="text-xs text-admin-muted mt-0.5">
              Tente ajustar os termos da busca ou filtro de diretoria.
            </p>
          </div>
        )}
      </div>

      {/* Recent Entries Section */}
      <div className="space-y-4 pt-4 border-t border-admin-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-lg font-bold text-admin-text">
              Últimos Lançamentos do Ciclo
            </h3>
            <p className="text-xs text-admin-muted">
              Lançamentos recentes realizados no ciclo atual.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={origemFilter}
              onChange={(event) => {
                const valor = event.target.value as "" | ScoreEntryOrigin;
                setOrigemFilter(valor);
                if (activePeriod) {
                  void loadEntries(activePeriod.id, valor);
                }
              }}
              aria-label="Filtrar por origem"
              className="h-8 rounded-admin border border-admin-border bg-admin-surface px-2 text-xs text-admin-text"
            >
              <option value="">Todas as origens</option>
              <option value="MANUAL">Manual</option>
              <option value="AUTOMATICA">Automático</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => activePeriod && loadEntries(activePeriod.id)}
              disabled={loadingEntries || !activePeriod}
              className="text-xs"
            >
              {loadingEntries ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <RefreshCw className="mr-1.5 size-3.5" />
              )}
              Recarregar
            </Button>
          </div>
        </div>

        <div className="rounded-admin border border-admin-border bg-admin-surface overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-admin-border bg-admin-bg/60 text-admin-muted uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3">Membro</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Multiplicadores</th>
                  <th className="px-4 py-3">Pontos</th>
                  <th className="px-4 py-3">Descrição</th>
                  <th className="px-4 py-3">Data</th>
                  {canManage && <th className="px-4 py-3 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border">
                {entries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={canManage ? 7 : 6}
                      className="p-8 text-center text-admin-muted text-xs"
                    >
                      {activePeriod
                        ? "Nenhum lançamento registrado neste ciclo ainda."
                        : "Abra um ciclo para começar a registrar lançamentos."}
                    </td>
                  </tr>
                ) : (
                  entries.map((entry) => {
                    const isReversed = entry.adjustments?.some(
                      (a) => a.kind === "REVERSAL"
                    );

                    return (
                      <tr
                        key={entry.id}
                        className={`hover:bg-admin-bg/30 transition-colors ${
                          isReversed ? "opacity-60 bg-red-500/5" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-semibold text-admin-text">
                          {entry.memberName}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-brand-violet/10 px-2 py-0.5 text-[10px] font-semibold text-brand-violet">
                            {entry.scoringTypeName || "Padrão"}
                          </span>
                          {entry.origem === "AUTOMATICA" && (
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                                Automático
                              </span>
                              {entry.taskId && (
                                <Link
                                  to={`/admin/tasks/${entry.taskId}/edit`}
                                  className="text-[10px] font-semibold text-brand-violet hover:underline"
                                >
                                  ver tarefa
                                </Link>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-admin-muted">
                          {entry.criteria && entry.criteria.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {entry.criteria.map((c) => (
                                <span
                                  key={c.criterionCode}
                                  className="rounded border border-admin-border px-1.5 py-0.5"
                                  title={`${c.criterionName}: ${c.optionLabel} (${c.multiplier}x)`}
                                >
                                  {c.multiplier}x
                                </span>
                              ))}
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-bold ${
                              isReversed
                                ? "line-through text-red-500"
                                : "text-brand-violet"
                            }`}
                          >
                            {formatPoints(entry.totalPoints)} pts
                          </span>
                          {isReversed && (
                            <span className="ml-1.5 rounded bg-red-500/15 px-1.5 py-0.5 text-[9px] font-bold text-red-600 uppercase">
                              Estornado
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 max-w-xs truncate text-admin-muted" title={entry.description}>
                          {entry.description}
                        </td>
                        <td className="px-4 py-3 text-admin-muted text-[11px]">
                          {formatDateTime(entry.createdAt)}
                        </td>
                        {canManage && (
                          <td className="px-4 py-3 text-right">
                            {!isReversed && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setReversalTarget(entry)}
                                className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-500/10"
                                title="Estornar lançamento"
                              >
                                <Trash2 className="size-3.5 mr-1" />
                                Estornar
                              </Button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ManagePeriodsModal
        isOpen={periodsModalOpen}
        onClose={() => setPeriodsModalOpen(false)}
        periods={periods}
        canManage={canManage}
        onPeriodChange={() => loadData()}
      />

      <ScoreReversalModal
        isOpen={Boolean(reversalTarget)}
        onClose={() => setReversalTarget(null)}
        entry={reversalTarget}
        onSuccess={() => {
          if (activePeriod) loadEntries(activePeriod.id);
        }}
      />
    </div>
  );
}
