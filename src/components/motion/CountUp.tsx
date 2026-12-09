import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

type CountUpProps = {
  value: string;
  className?: string;
  duration?: number;
};

const NUMBER_PATTERN = /^(\d[\d.]*)(.*)$/;

export function CountUp({ value, className, duration = 1.3 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();

  const match = value.match(NUMBER_PATTERN);
  const hasNumber = Boolean(match);
  const target = match ? Number(match[1].replace(/\./g, "")) : 0;
  const suffix = match ? match[2] : "";

  const [current, setCurrent] = useState(() => (reduce ? target : 0));

  useEffect(() => {
    if (!hasNumber || reduce) return;

    if (!inView) {
      // Rede de segurança: se o observer não disparar, mostra o valor final.
      const fallback = setTimeout(() => {
        if (!started.current) {
          started.current = true;
          setCurrent(target);
        }
      }, 4000);
      return () => clearTimeout(fallback);
    }

    if (started.current) return;
    started.current = true;

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration, reduce, hasNumber]);

  if (!hasNumber) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span ref={ref} className={className}>
      {current.toLocaleString("pt-BR")}
      {suffix}
    </span>
  );
}
