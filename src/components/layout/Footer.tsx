import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import {
  CORE_TECHNOLOGIES_PREVIEW,
  PRIMARY_NAV_ITEMS,
  SITE_CONFIG,
} from "@/config/site";
import { sanitizeExternalUrl } from "@/lib/security/url";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const safeCompanyUrl = sanitizeExternalUrl(SITE_CONFIG.parentCompany.url) ?? "https://os7.in";

  return (
    <footer className="mt-12 border-t border-border-warm bg-surface pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:mt-16 md:pb-10">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12 md:gap-10">
          {/* Brand & About MEDHAS */}
          <div className="min-w-0 md:col-span-5">
            <BrandLogo variant="full" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
              MEDHAS is a mobile-first interactive technology and Data Science learning platform built
              to turn complex concepts into clear explanations, visual intuition, practical code, and
              exam-ready confidence.
            </p>
            <div className="mt-5 flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-medium text-ink-muted sm:inline-flex">
              <span>About MEDHAS:</span>
              <span className="text-ink">Repository-powered · Zero fluff · Built for clarity</span>
            </div>
          </div>

          {/* Learning Navigation */}
          <div className="min-w-0 md:col-span-3">
            <h2 className="text-xs font-bold tracking-wider text-ink uppercase">
              Learning Navigation
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 md:grid-cols-1">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center text-sm text-ink-muted transition-colors hover:text-brand-orange"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Technology Categories */}
          <div className="min-w-0 md:col-span-4">
            <h2 className="text-xs font-bold tracking-wider text-ink uppercase">
              Technology Tracks
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
              {CORE_TECHNOLOGIES_PREVIEW.slice(0, 8).map((tech) => (
                <li key={tech.slug} className="min-w-0">
                  <Link
                    href={`/technologies/${tech.slug}`}
                    className="inline-flex min-h-10 items-center text-sm text-ink-muted transition-colors hover:text-brand-orange"
                  >
                    {tech.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border-warm pt-6 text-sm text-ink-muted sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-1.5">
            <span>MEDHAS is a product by</span>
            <a
              href={safeCompanyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1 font-semibold text-ink underline decoration-brand-orange/60 underline-offset-4 transition-colors hover:text-brand-orange"
            >
              <span>{SITE_CONFIG.parentCompany.name}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
