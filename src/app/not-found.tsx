import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center sm:py-24">
      <span className="rounded-lg border border-brand-orange/25 bg-brand-orange-tint px-3 py-1 font-mono text-xs font-bold text-brand-orange">
        404 · Page Not Found
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-ink sm:text-3xl">
        We couldn&apos;t find that lesson or page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
        The concept may have moved, or the link might be incomplete. Jump back into a technology
        track or search directly.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-orange-hover"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Go Home</span>
        </Link>
        <Link
          href="/technologies"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-warm bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-orange/50"
        >
          <Compass className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          <span>Browse Technologies</span>
        </Link>
        <Link
          href="/search"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-warm bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-orange/50"
        >
          <Search className="h-4 w-4 text-accent-blue" aria-hidden="true" />
          <span>Search</span>
        </Link>
      </div>
    </div>
  );
}
