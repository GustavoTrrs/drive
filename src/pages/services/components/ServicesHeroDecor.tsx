import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

function HudCorner({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn(
        "absolute size-8 text-brand-blue/35 sm:size-10 dark:text-brand-electric/40",
        className
      )}
    >
      <path d="M0 18 L18 0 H34" stroke="currentColor" strokeWidth="1" />
      <path
        d="M0 24 L24 0"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.45"
      />
      <path d="M0 18 V34" stroke="currentColor" strokeWidth="1" />
      <circle
        cx="9"
        cy="9"
        r="2.2"
        fill="currentColor"
        className="text-brand-blue dark:text-brand-magenta"
      />
    </svg>
  );
}

export function ServicesHeroDecor() {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const amplitude = reduce ? 7 : 18;

    const context = gsap.context(() => {
      gsap.to(".services-edge-tire-right", {
        y: amplitude,
        duration: reduce ? 14 : 8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

      gsap.to(".services-edge-tire-left", {
        y: -amplitude,
        duration: reduce ? 16 : 10,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }, container);

    return () => context.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1]"
    >
      <div className="absolute inset-4 sm:inset-8">
        <HudCorner className="left-0 top-0" />
        <HudCorner className="right-0 top-0 rotate-90" />
        <HudCorner className="bottom-0 right-0 rotate-180" />
        <HudCorner className="bottom-0 left-0 -rotate-90" />

        <span className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-brand-blue/25 dark:bg-brand-electric/25" />
        <span className="absolute bottom-0 left-1/2 h-3 w-px -translate-x-1/2 bg-brand-blue/25 dark:bg-brand-electric/25" />
      </div>

      <div className="absolute left-7 top-1/2 hidden -translate-y-1/2 items-center gap-3 lg:flex">
        <span className="[writing-mode:vertical-rl] text-[10px] font-semibold uppercase tracking-[0.45em] text-brand-blue/50 dark:text-brand-300/70">
          Serviços / 01
        </span>
        <span className="h-16 w-px bg-brand-blue/20 dark:bg-brand-electric/20" />
      </div>

      <div className="services-edge-tire-right absolute -right-6 top-24 hidden will-change-transform xl:block">
        <div className="size-[18rem] rounded-full border-[40px] border-brand-blue border-r-transparent dark:border-brand-electric dark:border-r-transparent" />
      </div>

      <div className="services-edge-tire-left absolute -left-6 bottom-16 hidden will-change-transform xl:block">
        <div className="size-56 rounded-full border-[32px] border-brand-blue border-l-transparent dark:border-brand-magenta dark:border-l-transparent" />
      </div>
    </div>
  );
}
