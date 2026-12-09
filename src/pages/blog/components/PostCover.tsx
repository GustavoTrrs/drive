import { useState } from "react";
import { fileUrl } from "@/services/api";
import { cn } from "@/lib/utils";

type PostCoverProps = {
  src?: string | null;
  alt: string;
  title: string;
  category?: string | null;
  className?: string;
  imageClassName?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function PostCover({
  src,
  alt,
  title,
  category,
  className,
  imageClassName,
  loading = "lazy",
  fetchPriority = "auto",
}: PostCoverProps) {
  const [failed, setFailed] = useState(false);
  const hasImage = Boolean(src) && !failed;

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gradient-to-br from-brand-blue-50 via-white to-brand-50 dark:from-brand-magenta/25 dark:via-brand-navy dark:to-brand-electric/15",
        className
      )}
    >
      {hasImage ? (
        <img
          src={fileUrl(src!)}
          alt={alt}
          onError={() => setFailed(true)}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          className={cn("h-full w-full object-cover", imageClassName)}
        />
      ) : (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 text-brand-blue opacity-[0.12] dark:text-brand-magenta"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-2 p-5 text-center">
            <span className="font-heading text-3xl font-bold tracking-tight text-brand-blue dark:text-brand-magenta">
              D3TEC
            </span>
            {category && (
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-700 dark:text-brand-200">
                {category}
              </span>
            )}
            <span className="line-clamp-2 max-w-xs text-base font-medium text-brand-950 dark:text-white">
              {title}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
