import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Calendar,
  Crown,
  Flame,
  LineChart,
  Loader2,
  Medal,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getMemberGamificationEvolution,
  getMemberGamificationScore,
  getScoreEntries,
  getScoringPeriodRanking,
  getScoringPeriods,
  type MemberScore,
  type PeriodEvolution,
  type RankingRow,
  type ScoreEntry,
  type ScoringPeriod,
} from "@/services/gamification.service";
import { EvolutionChart, type ChartPoint } from "./components/EvolutionChart";
import { formatDateTime, formatPoints, initials } from "./gamification-utils";

export default function AdminGamificationResultsPage() {
  const [periods, setPeriods] = useState<ScoringPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);
  const [ranking, setRanking] = useState<RankingRow[]>([]);
  const [search, setSearch] = useState("");

  // Selected member details
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [memberScore, setMemberScore] = useState<MemberScore | null>(null);
  const [memberEntries, setMemberEntries] = useState<ScoreEntry[]>([]);
  const [memberEvolution, setMemberEvolution] = useState<PeriodEvolution[]>([]);
  const [loadingMemberDetails, setLoadingMemberDetails] = useState(false);

  // General loading states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadInitial() {
    try {
      setLoading(true);
      const periodsRes = await getScoringPeriods({ size: 100 });
      setPeriods(periodsRes.content);

      const openPeriod =
        periodsRes.content.find((p) => p.status === "OPEN") ||
        periodsRes.content[0] ||
        null;

      if (openPeriod) {
        setSelectedPeriodId(openPeriod.id);
        await loadRanking(openPeriod.id);
      }
    } catch (err) {
      console.error("Erro ao carregar ciclos:", err);
      toast.error("Erro ao carregar dados de gamificação.");
    } finally {
      setLoading(false);
    }
  }

  async function loadRanking(periodId: number) {
    try {
      setRefreshing(true);
      const data = await getScoringPeriodRanking(periodId);
      setRanking(data);

      if (data.length > 0) {
        const firstMember = data[0];
        setSelectedMemberId(firstMember.memberId);
        loadMemberDetails(firstMember.memberId, periodId);
      } else {
        setSelectedMemberId(null);
        setMemberScore(null);
        setMemberEntries([]);
      }
    } catch (err) {
      console.error("Erro ao carregar ranking:", err);
      toast.error("Erro ao carregar ranking do ciclo.");
    } finally {
      setRefreshing(false);
    }
  }

  async function loadMemberDetails(memberId: number, periodId: number) {
    try {
      setLoadingMemberDetails(true);
      const [scoreData, entriesData, evoData] = await Promise.all([
        getMemberGamificationScore(memberId, periodId).catch(() => null),
        getScoreEntries({ memberId, periodId, size: 100 }).catch(() => ({
          content: [],
        })),
        getMemberGamificationEvolution(memberId).catch(() => []),
      ]);

      setMemberScore(scoreData);
      setMemberEntries(entriesData.content || []);
      setMemberEvolution(evoData || []);
    } catch (err) {
      console.error("Erro ao carregar detalhes do membro:", err);
    } finally {
      setLoadingMemberDetails(false);
    }
  }

  useEffect(() => {
    loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePeriodChange(newPeriodId: number) {
    setSelectedPeriodId(newPeriodId);
    loadRanking(newPeriodId);
  }

  function handleSelectMember(memberId: number) {
    setSelectedMemberId(memberId);
    if (selectedPeriodId) {
      loadMemberDetails(memberId, selectedPeriodId);
    }
  }

  // Filtered ranking list
  const filteredRanking = useMemo(() => {
    if (!search.trim()) return ranking;
    return ranking.filter((r) =>
      r.memberName.toLowerCase().includes(search.toLowerCase())
    );
  }, [ranking, search]);

  // Current selected period object
  const currentPeriod = periods.find((p) => p.id === selectedPeriodId);

  // Statistics
  const totalPointsDistributed = useMemo(() => {
    return ranking.reduce((acc, row) => acc + row.totalPoints, 0);
  }, [ranking]);

  const activeMembersCount = ranking.filter((r) => r.totalPoints > 0).length;
  const averagePoints =
    activeMembersCount > 0 ? totalPointsDistributed / activeMembersCount : 0;
  const leader = ranking.length > 0 && ranking[0].totalPoints > 0 ? ranking[0] : null;

  // Podium top 3
  const top1 = ranking[0];
  const top2 = ranking[1];
  const top3 = ranking[2];

  // Chart data calculation
  const evolutionChartPoints = useMemo<ChartPoint[]>(() => {
    if (!memberEntries || memberEntries.length === 0) return [];

    const sorted = [...memberEntries]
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
        )} pts (${entry.description.slice(0, 35)}...)`,
      });
    }

    return points;
  }, [memberEntries]);

  // Evolution across all cycles
  const periodEvolutionChartPoints = useMemo<ChartPoint[]>(() => {
    if (!memberEvolution || memberEvolution.length === 0) return [];
    return memberEvolution.map((evo) => ({
      label: evo.periodName,
      value: evo.points,
      caption: `${evo.periodName}: ${formatPoints(evo.points)} pts`,
    }));
  }, [memberEvolution]);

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
              <Trophy className="size-5" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-admin-text">
              Resultados & Ranking de Gamificação
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-admin-muted">
            Acompanhe a pontuação, ranking do ciclo e a evolução detalhada de cada membro.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Cycle Selector */}
          <div className="flex items-center gap-2">
            <Calendar className="size-4 text-brand-violet shrink-0" />
            <select
              value={selectedPeriodId ?? ""}
              onChange={(e) => handlePeriodChange(Number(e.target.value))}
              className="h-10 rounded-admin border border-admin-border bg-admin-surface px-3 text-xs font-semibold text-admin-text focus:outline-none focus:ring-1 focus:ring-brand-violet"
            >
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.status === "OPEN" ? "(Ciclo Aberto)" : "(Ciclo Encerrado)"}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => selectedPeriodId && loadRanking(selectedPeriodId)}
            disabled={refreshing}
            className="size-9"
            title="Atualizar ranking"
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-admin border border-admin-border bg-admin-surface p-4 space-y-1">
          <span className="text-xs font-medium text-admin-muted uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-brand-violet" />
            Total de Pontos
          </span>
          <p className="font-heading text-2xl font-bold text-brand-violet">
            {formatPoints(totalPointsDistributed)}
          </p>
          <p className="text-[11px] text-admin-muted">Distribuídos no ciclo</p>
        </div>

        <div className="rounded-admin border border-admin-border bg-admin-surface p-4 space-y-1">
          <span className="text-xs font-medium text-admin-muted uppercase tracking-wider flex items-center gap-1.5">
            <Users className="size-3.5 text-blue-500" />
            Membros Pontuados
          </span>
          <p className="font-heading text-2xl font-bold text-admin-text">
            {activeMembersCount}
          </p>
          <p className="text-[11px] text-admin-muted">De {ranking.length} membros no ranking</p>
        </div>

        <div className="rounded-admin border border-admin-border bg-admin-surface p-4 space-y-1">
          <span className="text-xs font-medium text-admin-muted uppercase tracking-wider flex items-center gap-1.5">
            <Flame className="size-3.5 text-amber-500" />
            Líder Atual
          </span>
          <p className="font-heading text-xl font-bold text-admin-text truncate">
            {leader ? leader.memberName : "Nenhum"}
          </p>
          <p className="text-[11px] text-admin-muted">
            {leader ? `${formatPoints(leader.totalPoints)} pontos` : "Aguardando pontos"}
          </p>
        </div>

        <div className="rounded-admin border border-admin-border bg-admin-surface p-4 space-y-1">
          <span className="text-xs font-medium text-admin-muted uppercase tracking-wider flex items-center gap-1.5">
            <LineChart className="size-3.5 text-emerald-500" />
            Média por Membro
          </span>
          <p className="font-heading text-2xl font-bold text-admin-text">
            {formatPoints(averagePoints)}
          </p>
          <p className="text-[11px] text-admin-muted">Entre membros ativos</p>
        </div>
      </div>

      {/* Podium Top 3 */}
      {ranking.length > 0 && ranking.some((r) => r.totalPoints > 0) && (
        <div className="rounded-admin border border-admin-border bg-gradient-to-b from-brand-violet/5 via-admin-surface to-admin-surface p-6 shadow-sm space-y-6">
          <div className="text-center space-y-1">
            <h3 className="font-heading text-lg font-bold text-admin-text flex items-center justify-center gap-2">
              <Crown className="size-5 text-amber-500" />
              Pódio do Ciclo {currentPeriod?.name}
            </h3>
            <p className="text-xs text-admin-muted">
              Os três membros com maior pontuação acumulada neste ciclo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end max-w-3xl mx-auto pt-4">
            {/* 2nd Place */}
            {top2 && (
              <div
                onClick={() => handleSelectMember(top2.memberId)}
                className={`flex flex-col items-center p-4 rounded-admin border transition-all cursor-pointer ${
                  selectedMemberId === top2.memberId
                    ? "border-slate-400 bg-slate-500/10 ring-2 ring-slate-400/30"
                    : "border-slate-300/50 bg-slate-400/5 hover:border-slate-400"
                }`}
              >
                <div className="flex size-14 items-center justify-center rounded-full bg-slate-300 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-heading font-bold text-lg mb-2 shadow">
                  {initials(top2.memberName)}
                </div>
                <div className="flex items-center gap-1 text-slate-500 font-bold text-xs">
                  <Medal className="size-4" /> 2º Lugar
                </div>
                <h4 className="font-heading font-bold text-sm text-admin-text text-center mt-1 truncate max-w-full">
                  {top2.memberName}
                </h4>
                <span className="font-heading text-base font-extrabold text-slate-600 dark:text-slate-300 mt-1">
                  {formatPoints(top2.totalPoints)} pts
                </span>
              </div>
            )}

            {/* 1st Place */}
            {top1 && (
              <div
                onClick={() => handleSelectMember(top1.memberId)}
                className={`flex flex-col items-center p-5 rounded-admin border transition-all cursor-pointer -translate-y-2 shadow-md ${
                  selectedMemberId === top1.memberId
                    ? "border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/30"
                    : "border-amber-500/50 bg-amber-500/10 hover:border-amber-500"
                }`}
              >
                <div className="relative mb-2">
                  <Crown className="size-6 text-amber-500 absolute -top-4 left-1/2 -translate-x-1/2 drop-shadow" />
                  <div className="flex size-16 items-center justify-center rounded-full bg-amber-400 dark:bg-amber-600 text-amber-950 dark:text-amber-50 font-heading font-bold text-xl shadow">
                    {initials(top1.memberName)}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wide">
                  <Trophy className="size-4" /> 1º Lugar
                </div>
                <h4 className="font-heading font-bold text-base text-admin-text text-center mt-1 truncate max-w-full">
                  {top1.memberName}
                </h4>
                <span className="font-heading text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                  {formatPoints(top1.totalPoints)} pts
                </span>
              </div>
            )}

            {/* 3rd Place */}
            {top3 && (
              <div
                onClick={() => handleSelectMember(top3.memberId)}
                className={`flex flex-col items-center p-4 rounded-admin border transition-all cursor-pointer ${
                  selectedMemberId === top3.memberId
                    ? "border-amber-700 bg-amber-700/10 ring-2 ring-amber-700/30"
                    : "border-amber-700/40 bg-amber-700/5 hover:border-amber-700"
                }`}
              >
                <div className="flex size-14 items-center justify-center rounded-full bg-amber-700/20 text-amber-800 dark:text-amber-300 font-heading font-bold text-lg mb-2 shadow">
                  {initials(top3.memberName)}
                </div>
                <div className="flex items-center gap-1 text-amber-700 dark:text-amber-500 font-bold text-xs">
                  <Medal className="size-4" /> 3º Lugar
                </div>
                <h4 className="font-heading font-bold text-sm text-admin-text text-center mt-1 truncate max-w-full">
                  {top3.memberName}
                </h4>
                <span className="font-heading text-base font-extrabold text-amber-700 dark:text-amber-500 mt-1">
                  {formatPoints(top3.totalPoints)} pts
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Grid: Ranking Table (Left) & Member Details with Evolution Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Ranking List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-admin border border-admin-border bg-admin-surface p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-admin-text">
                Classificação Geral do Ciclo
              </h3>
              <span className="text-xs text-admin-muted font-medium">
                {ranking.length} membros
              </span>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-admin-muted" />
              <Input
                placeholder="Filtrar por nome..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 text-xs"
              />
            </div>

            <div className="divide-y divide-admin-border max-h-[560px] overflow-y-auto">
              {filteredRanking.length === 0 ? (
                <p className="p-6 text-center text-xs text-admin-muted">
                  Nenhum membro encontrado.
                </p>
              ) : (
                filteredRanking.map((row) => {
                  const isSelected = selectedMemberId === row.memberId;
                  const isTop1 = row.position === 1;
                  const isTop2 = row.position === 2;
                  const isTop3 = row.position === 3;

                  return (
                    <div
                      key={row.memberId}
                      onClick={() => handleSelectMember(row.memberId)}
                      className={`flex items-center justify-between p-3 cursor-pointer transition-all ${
                        isSelected
                          ? "bg-brand-violet/10 border-l-4 border-brand-violet font-semibold"
                          : "hover:bg-admin-bg/50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Position badge */}
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isTop1
                              ? "bg-amber-500 text-white"
                              : isTop2
                                ? "bg-slate-400 text-white"
                                : isTop3
                                  ? "bg-amber-700 text-white"
                                  : "bg-admin-bg text-admin-muted"
                          }`}
                        >
                          {row.position}
                        </span>

                        {/* Avatar */}
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-navy/10 text-brand-navy dark:bg-white/10 dark:text-white font-semibold text-xs">
                          {initials(row.memberName)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-admin-text">
                            {row.memberName}
                          </p>
                        </div>
                      </div>

                      <span className="font-heading font-bold text-xs text-brand-violet shrink-0 ml-2">
                        {formatPoints(row.totalPoints)} pts
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Member Detail with Evolution Chart */}
        <div className="lg:col-span-7 space-y-6">
          {selectedMemberId && memberScore ? (
            <div className="rounded-admin border border-admin-border bg-admin-surface p-6 shadow-sm space-y-6">
              {/* Member overview card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-admin-border pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-14 items-center justify-center rounded-full bg-brand-violet text-white font-heading font-bold text-xl shadow">
                    {initials(memberScore.memberName)}
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-admin-text">
                      {memberScore.memberName}
                    </h3>
                    <p className="text-xs text-admin-muted">
                      Posição no Ranking:{" "}
                      <strong className="text-brand-violet">#{memberScore.position}</strong> de {ranking.length}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-admin bg-brand-violet/10 p-3 text-center min-w-28">
                    <span className="text-[10px] font-semibold uppercase text-brand-violet">
                      Neste Ciclo
                    </span>
                    <p className="font-heading text-lg font-bold text-brand-violet">
                      {formatPoints(memberScore.periodPoints)}
                    </p>
                  </div>
                  <div className="rounded-admin bg-admin-bg p-3 text-center min-w-28 border border-admin-border">
                    <span className="text-[10px] font-semibold uppercase text-admin-muted">
                      Total Histórico
                    </span>
                    <p className="font-heading text-lg font-bold text-admin-text">
                      {formatPoints(memberScore.allTimePoints)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Evolution Chart in selected cycle */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-admin-text flex items-center gap-1.5">
                      <LineChart className="size-4 text-brand-violet" />
                      Evolução da Pontuação no Ciclo Selecionado
                    </h4>
                    <p className="text-xs text-admin-muted">
                      Acúmulo progressivo de pontos a cada atividade entregue neste ciclo.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-brand-violet">
                    {memberScore.entryCount} {memberScore.entryCount === 1 ? "lançamento" : "lançamentos"}
                  </span>
                </div>

                {loadingMemberDetails ? (
                  <div className="flex h-56 items-center justify-center">
                    <Loader2 className="size-6 animate-spin text-brand-violet" />
                  </div>
                ) : (
                  <div className="rounded-admin border border-admin-border bg-admin-bg/30 p-4">
                    <EvolutionChart
                      points={evolutionChartPoints}
                      emptyMessage="Nenhuma pontuação registrada para este membro no ciclo selecionado."
                      valueSuffix="pts"
                      height={240}
                    />
                  </div>
                )}
              </div>

              {/* Evolution across all cycles if multiple exist */}
              {periodEvolutionChartPoints.length > 1 && (
                <div className="space-y-3 pt-2">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-admin-text flex items-center gap-1.5">
                      <Award className="size-4 text-brand-electric" />
                      Histórico por Ciclo de Gamificação
                    </h4>
                    <p className="text-xs text-admin-muted">
                      Total de pontos conquistados em cada ciclo encerrado ou aberto.
                    </p>
                  </div>

                  <div className="rounded-admin border border-admin-border bg-admin-bg/30 p-4">
                    <EvolutionChart
                      points={periodEvolutionChartPoints}
                      valueSuffix="pts"
                      height={200}
                    />
                  </div>
                </div>
              )}

              {/* Member entries table for the cycle */}
              <div className="space-y-3 pt-2">
                <h4 className="font-heading font-bold text-sm text-admin-text">
                  Atividades Pontuadas no Ciclo ({memberEntries.length})
                </h4>

                <div className="divide-y divide-admin-border rounded-admin border border-admin-border max-h-64 overflow-y-auto">
                  {memberEntries.length === 0 ? (
                    <p className="p-4 text-center text-xs text-admin-muted">
                      Nenhuma atividade pontuada neste ciclo.
                    </p>
                  ) : (
                    memberEntries.map((entry) => {
                      const isReversed = entry.adjustments?.some(
                        (a) => a.kind === "REVERSAL"
                      );

                      return (
                        <div
                          key={entry.id}
                          className={`p-3.5 space-y-1.5 text-xs transition-colors ${
                            isReversed ? "bg-red-500/5 opacity-60" : "hover:bg-admin-bg/40"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-admin-text flex items-center gap-2">
                              <span className="rounded bg-brand-violet/15 px-2 py-0.5 text-[10px] text-brand-violet">
                                {entry.scoringTypeName || "Padrão"}
                              </span>
                              {entry.description}
                            </span>
                            <span
                              className={`font-bold ${
                                isReversed
                                  ? "line-through text-red-500"
                                  : "text-brand-violet"
                              }`}
                            >
                              +{formatPoints(entry.totalPoints)} pts
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-admin-muted">
                            <div className="flex items-center gap-2">
                              {entry.criteria?.map((c) => (
                                <span key={c.criterionCode}>
                                  {c.criterionName.slice(0, 4)}: {c.multiplier}x
                                </span>
                              ))}
                            </div>
                            <span>{formatDateTime(entry.createdAt)}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-16 text-center rounded-admin border border-dashed border-admin-border bg-admin-surface/30">
              <User className="size-12 text-admin-muted/60 mb-2" />
              <p className="text-sm font-semibold text-admin-text">
                Selecione um membro no ranking
              </p>
              <p className="text-xs text-admin-muted mt-0.5">
                Clique em qualquer membro da lista ao lado para ver o gráfico de evolução e histórico detalhado.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
