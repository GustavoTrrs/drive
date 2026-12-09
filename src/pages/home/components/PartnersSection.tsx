import { useEffect, useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { getPartners, type PartnerBackend } from "@/services/partners.service";
import { fileUrl } from "@/services/api";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { cn } from "@/lib/utils";

const FALLBACK_LOGOS: Record<string, string> = {
  assespro: "/graphics/partners/assespro.svg",
  "aws activate": "/graphics/partners/aws-activate.svg",
  "brasil junior": "/graphics/partners/brasil-junior.svg",
  "d3 moda": "/graphics/partners/d3-moda.svg",
  github: "/graphics/partners/github.svg",
  "mercado pago": "/graphics/partners/mercado-pago.svg",
  "nucleo de inovacao ufrn": "/graphics/partners/nucleo-ufrn.svg",
  "rd station": "/graphics/partners/rd-station.svg",
  sebrae: "/graphics/partners/sebrae.svg",
  vtex: "/graphics/partners/vtex.svg",
};

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function fallbackLogo(name: string) {
  return FALLBACK_LOGOS[normalizeName(name)];
}

function PartnerLogo({ partner }: { partner: PartnerBackend }) {
  const backendSrc = fileUrl(partner.logo);
  const fallbackSrc = fallbackLogo(partner.nome);
  const [src, setSrc] = useState(() => fallbackSrc || backendSrc || "");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!backendSrc || backendSrc === fallbackSrc) return;

    let cancelled = false;
    const image = new Image();

    image.onload = () => {
      if (cancelled) return;
      setSrc(backendSrc);
      setFailed(false);
    };

    image.src = backendSrc;

    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [backendSrc, fallbackSrc]);

  const content =
    !src || failed ? (
      <span className="max-w-[90%] text-center text-sm font-semibold uppercase leading-5 tracking-wide text-brand-700">
        {partner.nome}
      </span>
    ) : (
      <img
        src={src}
        alt={partner.nome}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (fallbackSrc && src !== fallbackSrc) {
            setSrc(fallbackSrc);
            return;
          }
          setFailed(true);
        }}
        className="h-full w-full object-contain transition-transform duration-300 group-hover/logo:scale-105"
      />
    );

  return (
    <div className="flex h-full w-full items-center justify-center dark:rounded-md dark:bg-white dark:p-3">
      {content}
    </div>
  );
}

function PartnerCard({
  partner,
  index,
}: {
  partner: PartnerBackend;
  index: number;
}) {
  const tinted = index % 5 === 1 || index % 5 === 3;

  return (
    <div
      className={cn(
        "group/logo relative flex h-36 w-52 shrink-0 items-center justify-center border-r border-border-soft p-3 transition-colors duration-300 before:pointer-events-none before:absolute before:inset-0 before:z-10 before:border before:border-transparent before:content-[''] before:transition-colors hover:bg-brand-blue-50/50 hover:before:border-brand-blue/30 dark:border-white/10 dark:hover:bg-brand-electric/10 dark:hover:before:border-brand-electric/40 sm:h-40 sm:w-64",
        tinted
          ? "bg-brand-50/35 dark:bg-brand-electric/[0.06]"
          : "bg-white dark:bg-brand-navy"
      )}
    >
      <PartnerLogo partner={partner} />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 z-20 flex size-5 translate-x-1/2 -translate-y-1/2 items-center justify-center text-brand-700/60 transition-all duration-500 group-hover/logo:rotate-45 group-hover/logo:scale-110 dark:text-brand-magenta"
      >
        <Plus className="size-4" strokeWidth={1.25} />
      </span>
    </div>
  );
}

function PartnerMarqueeRow({
  partners,
  direction,
  startIndex = 0,
}: {
  partners: PartnerBackend[];
  direction: "left" | "right";
  startIndex?: number;
}) {
  const marqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = marqueeRef.current;
    if (!track || partners.length === 0) return;

    const start = direction === "left" ? "0" : "-50%";
    const end = direction === "left" ? "-50%" : "0";

    const animation = track.animate(
      [
        { transform: `translate3d(${start}, 0, 0)` },
        { transform: `translate3d(${end}, 0, 0)` },
      ],
      {
        duration: 42000,
        iterations: Infinity,
        easing: "linear",
      }
    );

    return () => animation.cancel();
  }, [partners, direction]);

  return (
    <div
      className="partner-marquee-container relative overflow-hidden border border-border-soft bg-white dark:border-white/10 dark:bg-brand-navy"
      style={{
        maskImage:
          "linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%)",
      }}
    >
      <div ref={marqueeRef} className="partner-marquee flex w-max">
        <div className="flex shrink-0">
          {partners.map((partner, index) => (
            <PartnerCard
              key={partner.id}
              partner={partner}
              index={startIndex + index}
            />
          ))}
        </div>

        <div className="flex shrink-0" aria-hidden="true">
          {partners.map((partner, index) => (
            <PartnerCard
              key={`duplicated-${partner.id}`}
              partner={partner}
              index={startIndex + index}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PartnersSection() {
  const [partners, setPartners] = useState<PartnerBackend[]>([]);
  const [loading, setLoading] = useState(true);

  const [firstRow, secondRow] = useMemo(() => {
    const half = Math.ceil(partners.length / 2);
    return [partners.slice(0, half), partners.slice(half)];
  }, [partners]);

  useEffect(() => {
    getPartners()
      .then((data) => setPartners(data.filter((p) => p.autorizacaoExibicao)))
      .catch(() => setPartners([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && partners.length === 0) return null;

  return (
    <section className="bg-white px-6 py-16 dark:bg-brand-navy sm:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          editorial
          align="left"
          spectrumDark
          eyebrow="Parceiros"
          title="Empresas que confiam na D3TEC"
          subtitle="Instituições e empresas que caminham com a gente."
        />

        {loading ? (
          <p className="text-center text-base text-text-muted dark:text-white">
            Carregando...
          </p>
        ) : (
          <div
            role="region"
            aria-label="Logos de parceiros da D3TEC"
            className="space-y-4"
          >
            <PartnerMarqueeRow partners={firstRow} direction="left" />

            {secondRow.length > 0 && (
              <PartnerMarqueeRow
                partners={secondRow}
                direction="right"
                startIndex={firstRow.length}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
