import { useState, useEffect } from "react";
import {
  getIndicadores,
  type IndicadorBackend,
} from "@/services/indicadores.service";
import { CountUp } from "@/components/motion/CountUp";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

export function IndicadoresSection() {
  const [indicadores, setIndicadores] = useState<IndicadorBackend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getIndicadores()
      .then((data) => setIndicadores(data))
      .catch(() => setIndicadores([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && indicadores.length === 0) return null;

  return (
    <section className="bg-brand-blue px-6 py-16 home-spectrum-surface">
      <div className="mx-auto max-w-7xl">
        {loading ? (
          <p className="text-base text-brand-blue-100 dark:text-white">Carregando...</p>
        ) : (
          <Stagger className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3">
            {indicadores.map(({ valor, nome }) => (
              <StaggerItem key={nome}>
                <div className="font-heading text-4xl font-bold text-white">
                  <CountUp value={valor} />
                </div>
                <div className="mt-1 text-base text-brand-blue-100 dark:text-white">{nome}</div>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
