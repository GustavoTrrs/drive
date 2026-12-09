import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  Info,
  LineChart,
  Loader2,
  RefreshCw,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  getMyGamificationEvolution,
  getMyGamificationHistory,
  getMyGamificationScore,
  getScoringPeriods,
  type MemberScore,
  type PeriodEvolution,
  type ScoreEntry,
  type ScoringPeriod,
} from "@/services/gamification.service";
import { EvolutionChart, type ChartPoint } from "./components/EvolutionChart";
import { formatDateTime, formatPoints } from "./gamification-utils";

export default function MemberGamificationPage() {
  const [periods, setPeriods] = useState<ScoringPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);
  const [score, setScore] = useState<MemberScore | null>(null);
  const [history, setHistory] = useState<ScoreEntry[]>([]);
  const [evolution, setEvolution] = useState<PeriodEvolution[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadData(periodId?: number) {
    try {
      setRefreshing(true);
      const [periodsRes, scoreData, historyData, evoData] = await Promise.all([
        periods.length === 0 ? getScoringPeriods({ size: 100 }).catch(() => ({ content: [] })) : Promise.resolve(null),
        getMyGamificationScore(periodId).catch(() => null),
        getMyGamificationHistory({ periodId, size: 50 }).catch(() => ({ content: [] })),
        getMyGamificationEvolution().catch(() => []),
      ]);

      if (periodsRes) {
        setPeriods(periodsRes.content);
        if (!periodId) {
          const open = periodsRes.content.find((p) => p.status === "OPEN") || periodsRes.content[0];
          if (open) setSelectedPeriodId(open.id);
        }
      }

      setScore(scoreData);
      setHistory(historyData.content || []);
      setEvolution(evoData || []);
    } catch (err: unknown) {
      console.error("Erro ao carregar pontuação pessoal:", err);
      toast.error("Não foi possível carregar os dados de pontuação.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePeriodChange(newPeriodId: number) {
    setSelectedPeriodId(newPeriodId);
    loadData(newPeriodId);
  }

  // Cumulative evolution chart points for the selected cycle
  const periodEvolutionPoints = useMemo<ChartPoint[]>(() => {
    if (!history || history.length === 0) return [];

    const sorted = [...history]
      .filter((e) => !e.adjustments?.some((a) => a.kind === "REVERSAL"))
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

    if (sorted.length === 0) return [];

    let accumulated = 0;
    const points: ChartPoint[] = [];

    points.push({
      label: "Início",
      value: 0,
      caption: "Início do ciclo",
    });

    for (const entry of sorted) {
      accumulated += entry.totalPoints;
      const dateLabel = new Date(entry.createdAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      });

      points.push({
        label: dateLabel,
        value: accumulated,
        caption: `${entry.scoringTypeName || "Atividade"}: +${formatPoints(
          entry.totalPoints
        )} pts`,
      });
    }

    return points;
  }, [history]);

  // Overall cycles evolution chart points
  const cyclesEvolutionPoints = useMemo<ChartPoint[]>(() => {
    if (!evolution || evolution.length === 0) return [];
    return evolution.map((evo) => ({
      label: evo.periodName,
      value: evo.points,
      caption: `${evo.periodName}: ${formatPoints(evo.points)} pts`,
    }));
  }, [evolution]);

  if (loading) {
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
              <Star className="size-5 fill-current" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-admin-text">
              Minha Gamificação & Pontuação
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-admin-muted">
            Acompanhe seus pontos conquistados, posição no ranking e histórico de entregas.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {periods.length > 0 && (
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-brand-violet shrink-0" />
              <select
                value={selectedPeriodId ?? ""}
                onChange={(e) => handlePeriodChange(Number(e.target.value))}
                className="h-10 rounded-admin border border-admin-border bg-admin-surface px-3 text-xs font-semibold text-admin-text focus:outline-none focus:ring-1 focus:ring-brand-violet"
              >
                {periods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.status === "OPEN" ? "(Ciclo Atual)" : "(Ciclo Encerrado)"}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => loadData(selectedPeriodId ?? undefined)}
            disabled={refreshing}
            className="size-9"
            title="Atualizar dados"
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Notice if no member profile linked */}
      {score && score.memberId === 0 && (
        <div className="flex items-start gap-3 rounded-admin border border-blue-500/30 bg-blue-500/10 p-4 text-blue-900 dark:text-blue-200">
          <Info className="size-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-sm">Painel Informativo de Membro</p>
            <p>
              Você está autenticado como <strong>{score.memberName}</strong>. Para receber pontuações em tarefas, vincule seu usuário a um perfil de membro da D3 na aba de membros.
            </p>
          </div>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Period Points */}
        <div className="rounded-admin border-2 border-brand-violet/60 bg-gradient-to-br from-brand-violet/15 via-brand-violet/5 to-transparent p-5 space-y-1 shadow-sm">
          <span className="text-xs font-semibold text-brand-violet uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="size-4" />
            Pontos no Ciclo
          </span>
          <p className="font-heading text-3xl font-extrabold text-brand-violet">
            {formatPoints(score?.periodPoints)}
          </p>
          <p className="text-xs text-admin-muted font-medium">
            Ciclo: {score?.periodName || "Vigente"}
          </p>
        </div>

        {/* Ranking Position */}
        <div className="rounded-admin border border-admin-border bg-admin-surface p-5 space-y-1 shadow-sm">
          <span className="text-xs font-semibold text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
            <Trophy className="size-4" />
            Posição no Ranking
          </span>
          <p className="font-heading text-3xl font-extrabold text-admin-text">
            {score?.position && score.position > 0 ? `#${score.position}` : "-"}
          </p>
          <p className="text-xs text-admin-muted">
            {score?.position === 1
              ? "Parabéns, você é o líder atual!"
              : "No ciclo selecionado"}
          </p>
        </div>

        {/* All-time Points */}
        <div className="rounded-admin border border-admin-border bg-admin-surface p-5 space-y-1 shadow-sm">
          <span className="text-xs font-semibold text-admin-muted uppercase tracking-wider flex items-center gap-1.5">
            <Award className="size-4 text-brand-electric" />
            Total Histórico
          </span>
          <p className="font-heading text-3xl font-extrabold text-admin-text">
            {formatPoints(score?.allTimePoints)}
          </p>
          <p className="text-xs text-admin-muted">Pontos acumulados em todos os ciclos</p>
        </div>

        {/* Entries Count */}
        <div className="rounded-admin border border-admin-border bg-admin-surface p-5 space-y-1 shadow-sm">
          <span className="text-xs font-semibold text-admin-muted uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="size-4 text-emerald-500" />
            Entregas Pontuadas
          </span>
          <p className="font-heading text-3xl font-extrabold text-admin-text">
            {score?.entryCount ?? 0}
          </p>
          <p className="text-xs text-admin-muted">Atividades avaliadas no ciclo</p>
        </div>
      </div>

      {/* Evolution Chart Section */}
      <div className="rounded-admin border border-admin-border bg-admin-surface p-6 shadow-sm space-y-4">
        <div>
          <h3 className="font-heading font-bold text-lg text-admin-text flex items-center gap-2">
            <LineChart className="size-5 text-brand-violet" />
            Sua Evolução no Ciclo Selecionado
          </h3>
          <p className="text-xs text-admin-muted">
            Acompanhe o acúmulo dos seus pontos à medida que cada entrega foi pontuada.
          </p>
        </div>

        <div className="rounded-admin border border-admin-border bg-admin-bg/30 p-4">
          <EvolutionChart
            points={periodEvolutionPoints}
            emptyMessage="Você ainda não possui lançamentos registrados neste ciclo."
            valueSuffix="pts"
            height={240}
          />
        </div>
      </div>

      {/* Cycles Evolution if multiple cycles */}
      {cyclesEvolutionPoints.length > 1 && (
        <div className="rounded-admin border border-admin-border bg-admin-surface p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-heading font-bold text-lg text-admin-text flex items-center gap-2">
              <History className="size-5 text-brand-electric" />
              Evolução Histórica por Ciclo
            </h3>
            <p className="text-xs text-admin-muted">
              Comparativo dos seus pontos finais em cada ciclo de gamificação da D3.
            </p>
          </div>

          <div className="rounded-admin border border-admin-border bg-admin-bg/30 p-4">
            <EvolutionChart
              points={cyclesEvolutionPoints}
              valueSuffix="pts"
              height={200}
            />
          </div>
        </div>
      )}

      {/* History of Score Entries */}
      <div className="rounded-admin border border-admin-border bg-admin-surface p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-admin-border pb-4">
          <div>
            <h3 className="font-heading font-bold text-lg text-admin-text flex items-center gap-2">
              <Clock className="size-5 text-brand-violet" />
              Histórico Detalhado de Entregas & Pontos
            </h3>
            <p className="text-xs text-admin-muted">
              Todas as contribuições e pontuações atribuídas ao seu perfil neste ciclo.
            </p>
          </div>

          <span className="text-xs text-admin-muted font-medium">
            {history.length} {history.length === 1 ? "registro" : "registros"}
          </span>
        </div>

        <div className="divide-y divide-admin-border">
          {history.length === 0 ? (
            <div className="py-12 text-center text-xs text-admin-muted">
              Nenhuma pontuação registrada para você neste ciclo ainda. Continue entregando resultados para pontuar!
            </div>
          ) : (
            history.map((entry) => {
              const isReversed = entry.adjustments?.some(
                (a) => a.kind === "REVERSAL"
              );

              return (
                <div
                  key={entry.id}
                  className={`py-4 space-y-2 text-xs transition-colors ${
                    isReversed ? "opacity-60 bg-red-500/5 px-3 rounded" : ""
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="rounded bg-brand-violet/15 px-2.5 py-0.5 text-[11px] font-bold text-brand-violet">
                        {entry.scoringTypeName || "Atividade"}
                      </span>
                      <h4 className="font-semibold text-admin-text text-sm">
                        {entry.description}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <span
                        className={`font-heading text-lg font-bold ${
                          isReversed
                            ? "line-through text-red-500"
                            : "text-brand-violet"
                        }`}
                      >
                        +{formatPoints(entry.totalPoints)} pts
                      </span>
                      {isReversed && (
                        <span className="rounded bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-600 uppercase">
                          Estornado
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Multipliers & details */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-admin-muted pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-admin-border bg-admin-bg/50 px-2 py-0.5">
                        Base: {entry.basePoints} pts
                      </span>
                      {entry.criteria?.map((c) => (
                        <span
                          key={c.criterionCode}
                          className="rounded border border-admin-border bg-admin-bg/50 px-2 py-0.5"
                          title={`${c.criterionName}: ${c.optionLabel} (${c.multiplier}x)`}
                        >
                          {c.criterionName}: {c.optionLabel} ({c.multiplier}x)
                        </span>
                      ))}
                    </div>

                    <span>Registrado em {formatDateTime(entry.createdAt)}</span>
                  </div>

                  {entry.adjustmentReason && (
                    <div className="rounded bg-amber-500/10 p-2 text-[11px] text-amber-700 dark:text-amber-300">
                      <strong>Ajuste manual:</strong> {entry.adjustmentReason}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
