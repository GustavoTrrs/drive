import { cn } from "@/lib/utils";

type CardTridentProps = {
  className?: string;
};

/**
 * Tridente decorativo para o fundo de cards. E estatico (sem animacao)
 * e usa os tokens de cor do tema, entao acompanha claro/escuro.
 */
export function CardTrident({ className }: CardTridentProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 360 540"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M180 18 L326 138 V382 L180 502 L34 382 V138 Z"
        fill="none"
        stroke="var(--trident-main)"
        strokeWidth="2.5"
        strokeOpacity="0.35"
      />
      <g
        fill="none"
        stroke="var(--trident-main)"
        strokeWidth="11"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <path d="M180 540 V70" />
        <path d="M180 392 L128 350 L94 292 V108" />
        <path d="M180 392 L232 350 L266 292 V108" />
      </g>
      <g fill="var(--trident-main)">
        <path d="M180 22 L206 80 H154 Z" />
        <path d="M94 60 L118 112 H70 Z" />
        <path d="M266 60 L290 112 H242 Z" />
      </g>
    </svg>
  );
}
