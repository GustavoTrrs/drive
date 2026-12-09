import { useEffect, useState } from "react";
import { getTaskScoringSummary } from "@/services/gamification.service";

export function useTaskScoreSummary() {
  const [pontos, setPontos] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getTaskScoringSummary()
      .then((summary) => {
        if (active) setPontos(summary.pontos);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return pontos;
}
