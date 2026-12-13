import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "compact" | "full" | "icon";
  href?: string;
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({
  variant = "full",
  href = "/",
  className,
  showTagline = false,
}: BrandLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <Image
        src="/brand/medhas-icon.svg"
        alt="MEDHAS emblem"
        width={variant === "compact" ? 32 : 36}
        height={variant === "compact" ? 30 : 34}
        className="shrink-0 object-contain"
        priority
      />
      {variant !== "icon" && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-extrabold tracking-tight text-ink",
              variant === "compact" ? "text-xl" : "text-2xl",
            )}
          >
            Medha<span className="text-brand-orange">s</span>
          </span>
          {showTagline && (
            <span className="mt-0.5 text-[11px] font-medium tracking-wide text-ink-muted">
              Learn. Experiment. Master.
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      aria-label="MEDHAS — Learn. Experiment. Master. Home"
      className="inline-flex min-h-11 items-center rounded-xl px-1 transition-opacity hover:opacity-90"
    >
      {content}
    </Link>
  );
}

export function OfficialBrandBanner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "aspect-[3/1] w-full overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-xs",
        className,
      )}
    >
      <Image
        src="/brand/medhas-logo.webp"
        alt="MEDHAS official brand identity — Learn. Experiment. Master."
        width={2172}
        height={724}
        sizes="(max-width: 1023px) calc(100vw - 4rem), 440px"
        className="h-full w-full object-contain"
        priority
      />
    </div>
  );
}
