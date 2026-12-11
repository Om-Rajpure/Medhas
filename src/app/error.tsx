"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("MEDHAS route error:", error.message);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center sm:py-24">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-red/25 bg-accent-red-soft text-accent-red">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-extrabold text-ink sm:text-3xl">
        Something went wrong while loading this page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
        An unexpected error occurred. Your local learning progress remains safely stored in your
        browser.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-orange-hover"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Try again</span>
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-border-warm bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand-orange/50"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
