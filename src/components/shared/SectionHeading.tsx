import { cn } from "@/lib/utils";
import { ParticleField } from "@/components/effects/ParticleField";
import { KineticConstellation } from "@/components/effects/KineticConstellation";
import { useTheme } from "@/contexts/ThemeContext";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  as?: "h1" | "h2";
  align?: "left" | "center";
  tone?: "default" | "light";
  accent?: "purple" | "blue";
  spectrumDark?: boolean;
  editorial?: boolean;
  editorialBackdrop?: "particles" | "hex" | "none";
  size?: "default" | "lg";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  as = "h2",
  align = "left",
  tone = "default",
  accent = "purple",
  spectrumDark = false,
  editorial = false,
  editorialBackdrop = "particles",
  size = "default",
  className,
}: SectionHeadingProps) {
  const large = size === "lg";
  const Heading = as;
  const { isDark } = useTheme();

  const content = (
    <>
      {eyebrow && (
        <div
          className={cn(
            "flex max-w-full",
            align === "center" ? "justify-center" : "justify-start"
          )}
        >
          <span
            className={cn(
              "flex flex-col",
              editorial
                ? "font-heading text-4xl font-bold leading-[1.08] tracking-tight text-brand-blue dark:text-brand-magenta sm:text-5xl lg:text-6xl"
                : cn(
                    "font-semibold uppercase tracking-widest",
                    large ? "text-base" : "text-[15px]",
                    tone === "light"
                      ? "text-brand-300"
                      : accent === "blue"
                        ? "text-brand-blue dark:text-brand-300"
                        : "text-brand-700 dark:text-brand-blue-200",
                    spectrumDark && "dark:text-brand-300"
                  )
            )}
          >
            {eyebrow}
            {editorial && (
              <span
                aria-hidden="true"
                className="mt-2 h-0.5 w-full bg-current/35"
              />
            )}
          </span>
        </div>
      )}

      <Heading
        className={cn(
          "font-heading font-semibold tracking-tight",
          large
            ? "text-4xl sm:text-5xl lg:text-[3.25rem]"
            : "text-3xl sm:text-4xl lg:text-[2.75rem]",
          tone === "light" ? "text-white" : "text-brand-950 dark:text-white"
        )}
      >
        {title}
      </Heading>

      {subtitle && (
        <p
          className={cn(
            "max-w-2xl",
            large
              ? "text-lg leading-8 sm:text-xl"
              : "text-[17px] leading-7 sm:text-lg",
            tone === "light" ? "text-white/80" : "text-text-muted dark:text-white"
          )}
        >
          {subtitle}
        </p>
      )}
    </>
  );

  if (editorial) {
    const centered = align === "center";
    const particleMask = centered
      ? "radial-gradient(ellipse 82% 135% at 50% 50%, black 45%, transparent 92%)"
      : "radial-gradient(ellipse 95% 120% at 60% 48%, black 40%, transparent 92%)";

    return (
      <div className={cn("relative isolate mb-10", className)}>
        {editorialBackdrop === "hex" ? (
          <KineticConstellation
            density={1.15}
            pattern="hex"
            color={
              isDark
                ? "rgba(172, 7, 230, 0.7)"
                : "rgba(0, 71, 255, 0.7)"
            }
            lineColor={
              isDark
                ? "rgba(106, 44, 235, 0.32)"
                : "rgba(0, 71, 255, 0.25)"
            }
            className="hidden sm:block"
            style={{
              maskImage: particleMask,
              WebkitMaskImage: particleMask,
            }}
          />
        ) : editorialBackdrop === "particles" ? (
          <ParticleField
            density={0.5}
            className="hidden sm:block"
            style={{
              maskImage: particleMask,
              WebkitMaskImage: particleMask,
              opacity: 0.4,
            }}
          />
        ) : null}

        <div
          className={cn(
            "relative z-10 flex flex-col gap-3",
            centered ? "items-center text-center" : "items-start text-left"
          )}
        >
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative mb-10", className)}>
      <div
        className={cn(
          "relative z-10 flex flex-col gap-3",
          align === "center"
            ? "items-center text-center"
            : "items-start text-left"
        )}
      >
        {content}
      </div>
    </div>
  );
}
