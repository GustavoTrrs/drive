import { http } from "./api";

export type GamificationCriterionOption = {
  id: number;
  label: string;
  multiplier: number;
  position: number;
  active: boolean;
};

export type GamificationCriterion = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  active: boolean;
  options: GamificationCriterionOption[];
};

export type GamificationCriterionPayload = {
  code: string;
  name: string;
  description?: string;
};

export type GamificationCriterionUpdatePayload = {
  name: string;
  description?: string;
  active: boolean;
};

export type GamificationOptionPayload = {
  label: string;
  multiplier: number;
  position: number;
};

export type GamificationOptionUpdatePayload = GamificationOptionPayload & {
  active: boolean;
};

export type GamificationTypePurpose = "MANUAL" | "TASK_COMPLETION" | "PR_MERGED";

export type GamificationType = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  basePoints: number;
  active: boolean;
  purpose: GamificationTypePurpose;
};

export type GamificationTypePayload = {
  code: string;
  name: string;
  description?: string;
  basePoints: number;
  purpose?: GamificationTypePurpose;
};

export type GamificationTypeUpdatePayload = {
  name: string;
  description?: string;
  basePoints: number;
  active: boolean;
};

const base = "/admin/gamification/criteria";
const typesBase = "/admin/gamification/types";

export async function getGamificationCriteria(activeOnly = false) {
  return (
    await http.get<GamificationCriterion[]>(base, {
      params: { activeOnly },
    })
  ).data;
}

export async function createGamificationCriterion(
  data: GamificationCriterionPayload
) {
  return (await http.post<GamificationCriterion>(base, data)).data;
}

export async function updateGamificationCriterion(
  id: number,
  data: GamificationCriterionUpdatePayload
) {
  return (await http.put<GamificationCriterion>(`${base}/${id}`, data)).data;
}

export async function setGamificationCriterionActive(
  id: number,
  active: boolean
) {
  return (
    await http.patch<GamificationCriterion>(`${base}/${id}/status`, null, {
      params: { active },
    })
  ).data;
}

export async function createGamificationOption(
  criterionId: number,
  data: GamificationOptionPayload
) {
  return (
    await http.post<GamificationCriterionOption>(
      `${base}/${criterionId}/options`,
      data
    )
  ).data;
}

export async function updateGamificationOption(
  criterionId: number,
  optionId: number,
  data: GamificationOptionUpdatePayload
) {
  return (
    await http.put<GamificationCriterionOption>(
      `${base}/${criterionId}/options/${optionId}`,
      data
    )
  ).data;
}

export async function setGamificationOptionActive(
  criterionId: number,
  optionId: number,
  active: boolean
) {
  return (
    await http.patch<GamificationCriterionOption>(
      `${base}/${criterionId}/options/${optionId}/status`,
      null,
      { params: { active } }
    )
  ).data;
}

export async function getGamificationTypes(activeOnly = false) {
  return (
    await http.get<GamificationType[]>(typesBase, {
      params: { activeOnly },
    })
  ).data;
}

export async function createGamificationType(data: GamificationTypePayload) {
  return (await http.post<GamificationType>(typesBase, data)).data;
}

export async function updateGamificationType(
  id: number,
  data: GamificationTypeUpdatePayload
) {
  return (await http.put<GamificationType>(`${typesBase}/${id}`, data)).data;
}

export async function setGamificationTypeActive(id: number, active: boolean) {
  return (
    await http.patch<GamificationType>(`${typesBase}/${id}/status`, null, {
      params: { active },
    })
  ).data;
}

export type PageResponse<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type ScoringPeriodStatus = "OPEN" | "CLOSED";

export type ScoringPeriod = {
  id: number;
  name: string;
  startsOn: string;
  endsOn: string;
  status: ScoringPeriodStatus;
  closedAt: string | null;
  closedByEmail: string | null;
  createdAt: string;
  updatedAt: string | null;
  pontuacoesAutomaticas?: number;
  prsAutomaticas?: number;
};

export type ScoreEntryCriterion = {
  criterionCode: string;
  criterionName: string;
  optionId: number | null;
  optionLabel: string;
  multiplier: number;
};

export type ScoreAdjustmentKind = "ADJUSTMENT" | "REVERSAL";

export type ScoreAdjustment = {
  id: number;
  kind: ScoreAdjustmentKind;
  points: number;
  reason: string;
  createdByEmail: string | null;
  createdAt: string;
};

export type ScoreEntryOrigin = "MANUAL" | "AUTOMATICA";

export type ScoreEntry = {
  id: number;
  periodId: number;
  memberId: number;
  memberName: string | null;
  memberEmail: string | null;
  scoringTypeId: number | null;
  scoringTypeCode: string | null;
  scoringTypeName: string | null;
  basePoints: number;
  originalPoints: number;
  totalPoints: number;
  description: string;
  adjustmentReason: string | null;
  origem: ScoreEntryOrigin;
  origemRef: string | null;
  taskId: number | null;
  createdByEmail: string | null;
  createdAt: string;
  criteria: ScoreEntryCriterion[];
  adjustments: ScoreAdjustment[];
};

export type ScoreEntryPreview = {
  scoringTypeId: number | null;
  scoringTypeCode: string | null;
  scoringTypeName: string | null;
  basePoints: number;
  criteria: ScoreEntryCriterion[];
  originalPoints: number;
};

export type RankingRow = {
  position: number;
  memberId: number;
  memberName: string;
  totalPoints: number;
};

export type MemberScore = {
  memberId: number;
  memberName: string;
  periodId: number;
  periodName: string;
  periodPoints: number;
  allTimePoints: number;
  position: number;
  entryCount: number;
};

export type PeriodEvolution = {
  periodId: number;
  periodName: string;
  startsOn: string;
  endsOn: string;
  points: number;
};

export type ScoringPeriodPayload = {
  name: string;
  startsOn: string;
  endsOn: string;
};

export type ScoreEntryQuery = {
  periodId?: number;
  memberId?: number;
  directorId?: number;
  origem?: ScoreEntryOrigin;
  page?: number;
  size?: number;
  sort?: string;
};

export type TaskScoreSummary = {
  automacaoAtiva: boolean;
  tipoId: number | null;
  tipoNome: string | null;
  pontos: number | null;
  pendentes: number;
  prPendentes: number;
  cicloAbertoId: number | null;
  cicloAbertoNome: string | null;
};

export type CreateScoreEntryPayload = {
  periodId: number;
  memberId: number;
  scoringTypeId?: number;
  basePoints?: number;
  complexityOptionId: number;
  qualityOptionId: number;
  impactOptionId: number;
  effectivePoints?: number;
  adjustmentReason?: string;
  description: string;
};

export type ScoreEntryPreviewPayload = {
  scoringTypeId?: number;
  basePoints?: number;
  complexityOptionId: number;
  qualityOptionId: number;
  impactOptionId: number;
};

const periodsBase = "/admin/gamification/periods";
const entriesBase = "/admin/gamification/entries";
const memberBase = "/gamification";

export async function getScoringPeriods(params?: {
  page?: number;
  size?: number;
  sort?: string;
}) {
  return (
    await http.get<PageResponse<ScoringPeriod>>(periodsBase, {
      params: { sort: "startsOn,desc", size: 100, ...params },
    })
  ).data;
}

export async function getOpenScoringPeriod() {
  return (await http.get<ScoringPeriod>(`${periodsBase}/open`)).data;
}

export async function getScoringPeriod(id: number) {
  return (await http.get<ScoringPeriod>(`${periodsBase}/${id}`)).data;
}

export async function createScoringPeriod(data: ScoringPeriodPayload) {
  return (await http.post<ScoringPeriod>(periodsBase, data)).data;
}

export async function closeScoringPeriod(id: number) {
  return (await http.post<ScoringPeriod>(`${periodsBase}/${id}/close`)).data;
}

export async function deleteScoringPeriod(id: number) {
  await http.delete(`${periodsBase}/${id}`);
}

export async function getScoringPeriodRanking(periodId: number) {
  return (
    await http.get<RankingRow[]>(`${periodsBase}/${periodId}/ranking`)
  ).data;
}

export async function getScoreEntries(params: ScoreEntryQuery = {}) {
  return (
    await http.get<PageResponse<ScoreEntry>>(entriesBase, {
      params: { size: 50, sort: "createdAt,desc", ...params },
    })
  ).data;
}

export async function getScoreEntry(id: number) {
  return (await http.get<ScoreEntry>(`${entriesBase}/${id}`)).data;
}

export async function previewScoreEntry(data: ScoreEntryPreviewPayload) {
  return (await http.post<ScoreEntryPreview>(`${entriesBase}/preview`, data))
    .data;
}

export async function createScoreEntry(data: CreateScoreEntryPayload) {
  return (await http.post<ScoreEntry>(entriesBase, data)).data;
}

export async function adjustScoreEntry(
  id: number,
  data: { points: number; reason: string }
) {
  return (
    await http.post<ScoreAdjustment>(`${entriesBase}/${id}/adjustments`, data)
  ).data;
}

export async function reverseScoreEntry(
  id: number,
  data: { reason: string }
) {
  return (
    await http.post<ScoreAdjustment>(`${entriesBase}/${id}/reversal`, data)
  ).data;
}

export async function getMemberGamificationScore(
  memberId: number,
  periodId?: number
) {
  return (
    await http.get<MemberScore>(`${entriesBase}/members/${memberId}/score`, {
      params: periodId ? { periodId } : undefined,
    })
  ).data;
}

export async function getMemberGamificationEvolution(memberId: number) {
  return (
    await http.get<PeriodEvolution[]>(
      `${entriesBase}/members/${memberId}/evolution`
    )
  ).data;
}

export async function getMyGamificationScore(periodId?: number) {
  return (
    await http.get<MemberScore>(`${memberBase}/me`, {
      params: periodId ? { periodId } : undefined,
    })
  ).data;
}

export async function getMyGamificationHistory(params?: {
  periodId?: number;
  page?: number;
  size?: number;
}) {
  return (
    await http.get<PageResponse<ScoreEntry>>(`${memberBase}/me/history`, {
      params: { size: 20, sort: "createdAt,desc", ...params },
    })
  ).data;
}

export async function getMyGamificationEvolution() {
  return (await http.get<PeriodEvolution[]>(`${memberBase}/me/evolution`))
    .data;
}

export async function getMyGamificationRanking(periodId?: number) {
  return (
    await http.get<RankingRow[]>(`${memberBase}/ranking`, {
      params: periodId ? { periodId } : undefined,
    })
  ).data;
}

const taskScoringBase = "/admin/gamification/task-scoring";

export async function getTaskScoringSummary() {
  return (await http.get<TaskScoreSummary>(`${taskScoringBase}/summary`)).data;
}

export async function awardPendingTaskScores(periodId: number) {
  return (
    await http.post<{ pontuadas: number; prs: number }>(
      `${taskScoringBase}/pending/${periodId}/award`
    )
  ).data;
}
