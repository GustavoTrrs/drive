import { useEffect, useState } from "react";
import { Award, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  awardPendingTaskScores,
  getTaskScoringSummary,
  type TaskScoreSummary,
} from "@/services/gamification.service";

function formatPoints(value: number | null) {
  if (value == null) return "—";
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getErrorMessage(error: unknown, fallback: string) {
  const maybe = error as { response?: { data?: { message?: string } } };
  return maybe?.response?.data?.message || fallback;
}

export default function TaskScoringSection() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("GAMIFICATION_MANAGE");

  const [summary, setSummary] = useState<TaskScoreSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [awarding, setAwarding] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    getTaskScoringSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        toast.error(
          getErrorMessage(
            error,
            "Não foi possível carregar a pontuação automática."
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

  async function reprocessar() {
    if (!summary?.cicloAbertoId) return;
    setAwarding(true);
    try {
      const result = await awardPendingTaskScores(summary.cicloAbertoId);
      const partes = [
        result.pontuadas > 0 ? `${result.pontuadas} tarefa(s)` : null,
        result.prs > 0 ? `${result.prs} PR(s)` : null,
      ].filter(Boolean);
      toast.success(
        partes.length > 0
          ? `${partes.join(" e ")} pontuada(s).`
          : "Nenhuma pendência para pontuar."
      );
      setReloadToken((token) => token + 1);
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Não foi possível reprocessar as pendências.")
      );
    } finally {
      setAwarding(false);
    }
  }

  return (
    <section className="mb-8 rounded-admin border border-admin-border bg-admin-surface shadow-sm">
      <div className="flex flex-col gap-3 border-b border-admin-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Award className="size-4 text-admin-accent" />
            <h2 className="font-heading text-lg font-semibold text-admin-text">
              Pontuação automática por tarefa
            </h2>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-admin-muted">
            Ao concluir uma tarefa no quadro, os membros recebem os pontos do
            tipo escolhido na própria tarefa ou, sem escolha,{" "}
            <strong className="text-admin-text">
              {formatPoints(summary?.pontos ?? null)} pts
            </strong>{" "}
            (tipo padrão). Vale para tarefas da Empresa e de Projetos. Quem
            moveu a tarefa não recebe. PRs merged sem tarefa vinculada também
            pontuam o autor. Sem ciclo aberto, as conclusões ficam pendentes e
            pontuam quando um ciclo vigente for aberto.
          </p>
        </div>

        {canManage && (
          <Button
            type="button"
            variant="outline"
            onClick={() => void reprocessar()}
            disabled={
              loading ||
              awarding ||
              !summary?.cicloAbertoId ||
              summary.pendentes + (summary.prPendentes ?? 0) === 0
            }
            className="h-9 w-fit rounded-admin border-admin-border bg-admin-surface text-admin-text hover:bg-admin-surface-soft"
            title={
              summary?.cicloAbertoId
                ? "Reprocessar pendências no ciclo aberto"
                : "Nenhum ciclo aberto"
            }
          >
            {awarding ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Reprocessar pendentes
          </Button>
        )}
      </div>

      <div className="grid gap-3 px-5 py-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-admin border border-admin-border bg-admin-bg/40 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
            Situação
          </p>
          <p className="mt-0.5 text-sm font-semibold text-admin-text">
            {loading
              ? "Carregando…"
              : summary?.automacaoAtiva
                ? "Ligada"
                : "Desligada ou sem tipo"}
          </p>
        </div>
        <div className="rounded-admin border border-admin-border bg-admin-bg/40 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
            Conclusões pendentes
          </p>
          <p className="mt-0.5 text-sm font-semibold text-admin-text">
            {loading ? "…" : (summary?.pendentes ?? 0)}
          </p>
        </div>
        <div className="rounded-admin border border-admin-border bg-admin-bg/40 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
            PRs merged pendentes
          </p>
          <p className="mt-0.5 text-sm font-semibold text-admin-text">
            {loading ? "…" : (summary?.prPendentes ?? 0)}
          </p>
        </div>
        <div className="rounded-admin border border-admin-border bg-admin-bg/40 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-admin-muted">
            Ciclo aberto
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-admin-text">
            {loading ? "…" : (summary?.cicloAbertoNome ?? "Nenhum")}
          </p>
        </div>
      </div>
    </section>
  );
}
