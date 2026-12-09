import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

type EdgeRingProps = {
  side: "left" | "right";
  size?: string;
  thickness?: string;
  offset?: string;
  float?: boolean;
  opacity?: number;
  className?: string;
};

export function EdgeRing({
  side,
  size = "18rem",
  thickness = "40px",
  offset = "0",
  float = false,
  opacity = 1,
  className,
}: EdgeRingProps) {
  const ringRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!float || !ringRef.current) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const amplitude = reduce ? 5 : 12;

    const context = gsap.context(() => {
      gsap.to(ringRef.current, {
        y: amplitude,
        duration: reduce ? 14 : 8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }, ringRef);

    return () => context.revert();
  }, [float]);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-[1] rounded-full border-brand-blue dark:border-brand-300",
        side === "right" ? "border-r-transparent" : "border-l-transparent",
        className
      )}
      style={
        side === "right"
          ? {
              right: offset,
              width: size,
              height: size,
              borderWidth: thickness,
              opacity,
            }
          : {
              left: offset,
              width: size,
              height: size,
              borderWidth: thickness,
              opacity,
            }
      }
    />
  );
}
