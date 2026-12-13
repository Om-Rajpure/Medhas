"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  Home,
  Map,
  Menu,
  Search,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Footer } from "@/components/layout/Footer";
import {
  CORE_TECHNOLOGIES_PREVIEW,
  PRIMARY_NAV_ITEMS,
  SITE_CONFIG,
  type NavItem,
} from "@/config/site";
import { sanitizeExternalUrl } from "@/lib/security/url";
import { cn } from "@/lib/utils";

function NavIcon({ name, className }: { name: NavItem["iconName"]; className?: string }) {
  switch (name) {
    case "home":
      return <Home className={className} aria-hidden="true" />;
    case "compass":
      return <Compass className={className} aria-hidden="true" />;
    case "map":
      return <Map className={className} aria-hidden="true" />;
    case "trophy":
      return <Trophy className={className} aria-hidden="true" />;
    case "bookmark":
      return <BookmarkCheck className={className} aria-hidden="true" />;
    case "search":
      return <Search className={className} aria-hidden="true" />;
  }
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [openMenuForPath, setOpenMenuForPath] = useState<string | null>(null);
  const mobileMenuOpen = openMenuForPath === pathname;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenuForPath(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/search");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const mobileBottomItems = PRIMARY_NAV_ITEMS.filter((item) =>
    ["/", "/technologies", "/practice", "/progress", "/search"].includes(item.href),
  );

  const safeOs7Url = sanitizeExternalUrl(SITE_CONFIG.parentCompany.url) ?? "https://os7.in";

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-brand-orange focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>

      {/* Mobile & Tablet Sticky Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border-warm bg-surface/95 px-3 backdrop-blur-sm sm:h-16 sm:px-5 lg:hidden">
        <div className="min-w-0">
          <BrandLogo variant="compact" />
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search lessons and technologies"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-warm bg-canvas text-ink transition-colors hover:border-brand-orange/50 hover:text-brand-orange"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpenMenuForPath(pathname)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-warm bg-canvas text-ink transition-colors hover:border-brand-orange/50 hover:text-brand-orange"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu" id="mobile-nav-drawer">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={() => setOpenMenuForPath(null)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile navigation"
            className="fixed inset-y-0 right-0 flex w-full max-w-[min(20rem,100vw)] flex-col border-l border-border-warm bg-surface shadow-xl"
          >
            <div className="flex h-14 items-center justify-between border-b border-border-warm px-4 sm:h-16">
              <BrandLogo variant="compact" />
              <button
                type="button"
                onClick={() => setOpenMenuForPath(null)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-warm bg-canvas text-ink hover:text-brand-orange"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <p className="px-2 text-xs font-bold tracking-wider text-ink-muted uppercase">
                Navigate
              </p>
              <ul className="mt-2 space-y-1">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                          active
                            ? "bg-brand-orange-tint text-brand-orange"
                            : "text-ink hover:bg-surface-subtle",
                        )}
                      >
                        <NavIcon name={item.iconName} className="h-4.5 w-4.5 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-7 px-2 text-xs font-bold tracking-wider text-ink-muted uppercase">
                Core Technologies
              </p>
              <div className="mt-2 flex flex-wrap gap-2 px-1">
                {CORE_TECHNOLOGIES_PREVIEW.slice(0, 8).map((tech) => (
                  <Link
                    key={tech.slug}
                    href={`/technologies/${tech.slug}`}
                    className="inline-flex min-h-9 items-center rounded-lg border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand-orange hover:text-brand-orange"
                  >
                    {tech.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-border-warm bg-canvas px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-xs text-ink-muted">
              <p className="font-semibold text-ink">{SITE_CONFIG.tagline}</p>
              <p className="mt-1">
                MEDHAS is a product by{" "}
                <a
                  href={safeOs7Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-orange underline underline-offset-2"
                >
                  OS7
                </a>
              </p>
            </div>
          </nav>
        </div>
      )}

      {/* Desktop Layout: Collapsible Left Sidebar + Main Column */}
      <div className="flex flex-1">
        <aside
          aria-label="Primary sidebar navigation"
          className={cn(
            "hidden shrink-0 border-r border-border-warm bg-surface transition-[width] duration-200 lg:flex lg:flex-col",
            sidebarCollapsed ? "w-[76px]" : "w-64",
          )}
        >
          <div className="sticky top-0 flex h-dvh flex-col">
            <div
              className={cn(
                "flex h-16 items-center border-b border-border-warm px-3",
                sidebarCollapsed ? "justify-center" : "justify-between",
              )}
            >
              {sidebarCollapsed ? (
                <BrandLogo variant="icon" />
              ) : (
                <BrandLogo variant="compact" />
              )}
              {!sidebarCollapsed && (
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(true)}
                  aria-label="Collapse sidebar"
                  aria-expanded={!sidebarCollapsed}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-warm bg-canvas text-ink-muted transition-colors hover:text-ink"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {sidebarCollapsed && (
              <div className="flex justify-center border-b border-border-warm py-2">
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(false)}
                  aria-label="Expand sidebar"
                  aria-expanded={!sidebarCollapsed}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-warm bg-canvas text-ink-muted transition-colors hover:text-ink"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Sidebar links">
              <ul className="space-y-1">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={cn(
                          "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                          sidebarCollapsed && "justify-center px-0",
                          active
                            ? "bg-brand-orange-tint text-brand-orange"
                            : "text-ink-muted hover:bg-surface-subtle hover:text-ink",
                        )}
                      >
                        <NavIcon name={item.iconName} className="h-4.5 w-4.5 shrink-0" />
                        {!sidebarCollapsed && <span>{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {!sidebarCollapsed && (
                <div className="mt-7">
                  <p className="px-3 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    Popular Tracks
                  </p>
                  <ul className="mt-2 space-y-0.5">
                    {CORE_TECHNOLOGIES_PREVIEW.slice(0, 6).map((tech) => {
                      const active = pathname === `/technologies/${tech.slug}`;
                      return (
                        <li key={tech.slug}>
                          <Link
                            href={`/technologies/${tech.slug}`}
                            className={cn(
                              "flex min-h-9 items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors",
                              active
                                ? "bg-surface-subtle font-semibold text-ink"
                                : "text-ink-muted hover:bg-surface-subtle/70 hover:text-ink",
                            )}
                          >
                            <span>{tech.name}</span>
                            <span className="font-mono text-[11px] text-ink-muted">
                              {tech.shortLabel}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </nav>

            {!sidebarCollapsed && (
              <div className="border-t border-border-warm p-3">
                <div className="rounded-xl border border-border-warm bg-canvas p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                    <span>{SITE_CONFIG.tagline}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    Interactive explanations, visualizers & exam-ready notes.
                  </p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Desktop Top Bar */}
          <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-border-warm bg-surface/95 px-6 backdrop-blur-sm lg:flex">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Global concept search"
              className="relative min-w-0 flex-1 max-w-md"
            >
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SQL joins, Python loops, Pandas..."
                aria-label="Search lessons and technologies"
                className="h-10 w-full rounded-xl border border-border-warm bg-canvas pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-brand-orange focus:bg-surface focus:outline-none"
              />
            </form>

            <div className="flex shrink-0 items-center gap-2.5 xl:gap-3">
              <span className="hidden whitespace-nowrap rounded-lg border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted xl:inline-flex">
                {SITE_CONFIG.tagline}
              </span>
              <Link
                href="/practice"
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-brand-orange px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-hover"
              >
                <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Practice Arena</span>
              </Link>
            </div>
          </header>

          <main id="main-content" className="min-w-0 flex-1">
            {children}
          </main>

          <Footer />
        </div>
      </div>

      {/* Mobile Bottom Quick-Access Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border-warm bg-surface/95 px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(32,32,32,0.06)] backdrop-blur-sm md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {mobileBottomItems.map((item) => {
            const active = isRouteActive(pathname, item.href);
            const shortTitle =
              item.label === "Technologies"
                ? "Learn"
                : item.label === "Practice Arena"
                  ? "Practice"
                  : item.label;
            return (
              <li key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  className={cn(
                    "relative flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-semibold leading-tight transition-colors",
                    active ? "text-brand-orange" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 h-0.5 w-7 rounded-full bg-brand-orange"
                    />
                  )}
                  <NavIcon name={item.iconName} className="h-4.5 w-4.5 shrink-0" />
                  <span className="max-w-full truncate">{shortTitle}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
