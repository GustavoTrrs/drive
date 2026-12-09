import { cn } from "@/lib/utils";
import { TridentSvg } from "./HeroTrident";

type CtaTridentProps = {
  className?: string;
};

/**
 * Versao estatica do tridente da home para decorar o CTA.
 * Os elementos graficos ficam dentro do proprio SVG, como se
 * estivessem surgindo do tridente.
 */
export function CtaTrident({ className }: CtaTridentProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "cta-graphics cta-trident pointer-events-none absolute z-0 hidden w-auto aspect-[2/3] origin-bottom rotate-[28deg] right-[6%] bottom-[-4%] h-[104%] opacity-[0.28] md:block lg:right-[14%] lg:bottom-[-8%] lg:h-[134%] lg:opacity-[0.4] xl:right-[16%] xl:bottom-[-10%] xl:h-[142%]",
        className
      )}
    >
      <TridentSvg variant="cta" />
    </div>
  );
}
