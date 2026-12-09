import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

const TRIDENT_HEIGHT = "clamp(520px, 52vw, 660px)";
const TRIDENT_WIDTH = "calc(clamp(520px, 52vw, 660px) * 2 / 3)";

export function TridentSvg({
  className,
  variant = "hero",
}: {
  className?: string;
  variant?: "hero" | "cta";
}) {
  return (
    <svg
      viewBox="0 0 360 540"
      className={cn("hero-trident-glow h-full w-full", className)}
      focusable="false"
    >
      {variant === "cta" && <CtaDecor />}
        <g className="hero-trident-halo">
          <path
            d="M180 18 L326 138 V382 L180 502 L34 382 V138 Z"
            fill="none"
            stroke="var(--trident-main)"
            strokeWidth="1.5"
            strokeOpacity="0.16"
          />
          <circle
            cx="180"
            cy="260"
            r="150"
            fill="none"
            stroke="var(--trident-echo)"
            strokeWidth="1.5"
            strokeDasharray="2 10"
            strokeOpacity="0.22"
          />
          <g
            fill="none"
            stroke="var(--trident-main)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.28"
          >
            <path d="M180 18 V6 M180 502 V514 M34 382 H20 M326 382 H340" />
            <path d="M180 88 V72 M92 150 L80 142 M268 150 L280 142" />
          </g>
          <g fill="var(--trident-main)" opacity="0.34">
            <circle cx="180" cy="18" r="2.5" />
            <circle cx="180" cy="502" r="2.5" />
            <circle cx="34" cy="382" r="2.5" />
            <circle cx="326" cy="382" r="2.5" />
          </g>
        </g>

        <g className="hero-trident-shards">
          <path
            className="hero-trident-shard"
            d="M62 164 L76 182 L58 190 L48 172 Z"
            fill="var(--trident-shard-accent)"
            opacity="0.65"
          />
          <path
            className="hero-trident-shard"
            d="M300 196 L312 214 L294 222 L286 204 Z"
            fill="var(--trident-main)"
            opacity="0.55"
          />
          <path
            className="hero-trident-shard"
            d="M118 42 L128 58 L112 64 Z"
            fill="var(--trident-main)"
            opacity="0.7"
          />
          <path
            className="hero-trident-shard"
            d="M272 442 L284 456 L268 464 Z"
            fill="var(--trident-echo)"
            opacity="0.55"
          />
        </g>

        <g
          className="hero-trident-echo"
          transform="translate(14 16)"
          fill="none"
          stroke="var(--trident-echo)"
          strokeWidth="24"
          strokeLinecap="square"
          strokeLinejoin="miter"
          opacity="0.45"
        >
          <path d="M180 540 V70" />
          <path d="M180 392 L128 350 L94 292 V108" />
          <path d="M180 392 L232 350 L266 292 V108" />
          <path d="M180 22 L206 80 H154 Z" fill="var(--trident-echo)" stroke="none" />
          <path d="M94 60 L118 112 H70 Z" fill="var(--trident-echo)" stroke="none" />
          <path d="M266 60 L290 112 H242 Z" fill="var(--trident-echo)" stroke="none" />
        </g>

        <g
          fill="none"
          stroke="var(--trident-main)"
          strokeWidth="24"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path className="hero-trident-line" d="M180 540 V70" />
          <path
            className="hero-trident-line"
            d="M180 392 L128 350 L94 292 V108"
          />
          <path
            className="hero-trident-line"
            d="M180 392 L232 350 L266 292 V108"
          />
        </g>

        <g fill="var(--trident-main)">
          <path className="hero-trident-tip" d="M180 22 L206 80 H154 Z" />
          <path className="hero-trident-tip" d="M94 60 L118 112 H70 Z" />
          <path className="hero-trident-tip" d="M266 60 L290 112 H242 Z" />
        </g>

        <g className="hero-trident-detail">
          <path
            d="M186 486 V86"
            fill="none"
            stroke="var(--trident-detail)"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M186 382 L134 340 L100 286 V120"
            fill="none"
            stroke="var(--trident-detail)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.35"
          />
          <path
            d="M174 382 L226 340 L260 286 V120"
            fill="none"
            stroke="var(--trident-detail)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.35"
          />
          {variant === "hero" && (
            <path
              d="M180 372 L198 392 L180 412 L162 392 Z"
              fill="var(--trident-core)"
              stroke="var(--trident-detail)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          )}
          <g
            stroke="var(--trident-detail)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.42"
          >
            <path d="M162 432 H198" />
            <path d="M162 456 H198" />
            <path d="M162 480 H198" />
          </g>
        </g>
    </svg>
  );
}

function CtaDecor() {
  return (
    <>
      <defs>
        <pattern
          id="cta-trident-dots"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="2"
            cy="2"
            r="1.2"
            fill="var(--trident-main)"
            opacity="0.55"
          />
        </pattern>
      </defs>

      <rect
        x="18"
        y="36"
        width="324"
        height="472"
        fill="url(#cta-trident-dots)"
        opacity="0.1"
      />

      <g
        fill="none"
        stroke="var(--trident-main)"
        strokeLinecap="square"
        opacity="0.3"
      >
        <circle
          cx="180"
          cy="300"
          r="198"
          strokeWidth="1.5"
          strokeDasharray="3 12"
        />
        <circle
          cx="180"
          cy="286"
          r="232"
          strokeWidth="1"
          strokeDasharray="1 16"
          opacity="0.7"
        />
        <path d="M318 444 A192 192 0 0 1 248 520" strokeWidth="2" />
        <path d="M42 164 A192 192 0 0 1 112 62" strokeWidth="1.5" opacity="0.7" />
        <path d="M300 440 H250 L228 462 V500" strokeWidth="2" />
        <path d="M62 420 H112 L132 400 V360" strokeWidth="2" />
        <path d="M300 92 H252 L232 112 V152" strokeWidth="2" />
        <path d="M60 300 H100 L120 280 V238" strokeWidth="2" />
        <path d="M300 200 H262 L242 180 V140" strokeWidth="2" />
        <path d="M62 96 H96 L116 76 V48" strokeWidth="1.5" opacity="0.8" />
        <path d="M298 330 H268 L248 350 V392" strokeWidth="1.5" opacity="0.8" />
      </g>

      <g fill="var(--trident-echo)" opacity="0.65">
        <circle cx="110" cy="250" r="4" />
        <circle cx="228" cy="500" r="4" />
        <circle cx="132" cy="360" r="4" />
        <circle cx="232" cy="152" r="4" />
        <circle cx="66" cy="120" r="3" />
        <circle cx="116" cy="48" r="3" />
        <circle cx="248" cy="392" r="3" />
      </g>

      <g opacity="0.6">
        <circle cx="120" cy="238" r="5" fill="none" stroke="var(--trident-echo)" strokeWidth="1.5" />
        <circle cx="120" cy="238" r="1.8" fill="var(--trident-main)" />
        <circle cx="242" cy="140" r="5" fill="none" stroke="var(--trident-echo)" strokeWidth="1.5" />
        <circle cx="242" cy="140" r="1.8" fill="var(--trident-main)" />
      </g>
    </>
  );
}

export function HeroTrident() {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const media = gsap.matchMedia();

    media.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const context = gsap.context(() => {
          const lines = gsap.utils.toArray<SVGPathElement>(
            ".hero-trident-line",
            container
          );
          const tips = gsap.utils.toArray<SVGPathElement>(
            ".hero-trident-tip",
            container
          );
          const shards = gsap.utils.toArray<SVGPathElement>(
            ".hero-trident-shard",
            container
          );
          const halo = container.querySelector<SVGGElement>(
            ".hero-trident-halo"
          );
          const details = container.querySelector<SVGGElement>(
            ".hero-trident-detail"
          );
          const echo = container.querySelector<SVGGElement>(
            ".hero-trident-echo"
          );

          lines.forEach((line) => {
            const length = line.getTotalLength();
            gsap.set(line, {
              strokeDasharray: length,
              strokeDashoffset: length,
            });
          });

          gsap.set(container, {
            y: 240,
            opacity: 0,
            scale: 0.94,
            transformOrigin: "50% 100%",
          });
          if (halo) gsap.set(halo, { opacity: 0 });
          if (details) gsap.set(details, { opacity: 0 });
          if (echo) gsap.set(echo, { opacity: 0 });
          gsap.set(tips, {
            opacity: 0,
            scale: 0.6,
            transformOrigin: "50% 50%",
          });
          gsap.set(shards, {
            opacity: 0,
            scale: 0.35,
            transformOrigin: "50% 50%",
          });

          const timeline = gsap.timeline({
            defaults: { ease: "power3.out" },
          });

          timeline
            .to(
              container,
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 1.25,
              },
              0
            )
            .to(halo, { opacity: 1, duration: 0.85 }, 0.1)
            .to(
              lines,
              {
                strokeDashoffset: 0,
                duration: 1,
                stagger: 0.14,
                ease: "power2.inOut",
              },
              0.2
            )
            .to(echo, { opacity: 0.45, duration: 0.55 }, 0.95)
            .to(
              tips,
              {
                opacity: 1,
                scale: 1,
                duration: 0.5,
                stagger: 0.08,
                ease: "back.out(1.7)",
              },
              1.05
            )
            .to(details, { opacity: 1, duration: 0.6 }, 1.1)
            .to(
              shards,
              {
                opacity: 1,
                scale: 1,
                duration: 0.55,
                stagger: 0.08,
                ease: "back.out(1.8)",
              },
              1.2
            );
        }, container);

        return () => context.revert();
      }
    );

    return () => media.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 right-0 z-20 hidden lg:block xl:right-[9%]"
      style={{ height: TRIDENT_HEIGHT, width: TRIDENT_WIDTH }}
    >
      <TridentSvg />
    </div>
  );
}
