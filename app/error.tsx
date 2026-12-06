"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FeedbackLink, usePageUrl } from "@/components/FeedbackLink";

const button =
  "ink-lift inline-flex items-center gap-2 rounded-md border border-foreground/80 bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[4px_4px_0_0_var(--ink)]";
const secondary =
  "inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-2.5 text-sm font-bold transition-colors hover:bg-accent";

/**
 * Shown when a page crashes while rendering, most likely a visualizer meeting an input it
 * can't handle. The nav and footer stay, so the student is never stranded on a blank page.
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // The input lives in the query string, so the same link would crash again on retry.
  // Offer the page without it.
  const pageUrl = usePageUrl();
  const url = pageUrl ? new URL(pageUrl) : null;
  const cleanPath = url?.search ? url.pathname : null;

  // Server errors carry only a digest (to match server logs); client errors carry their message.
  const digest = (error as { digest?: unknown } | null)?.digest;
  const detail =
    typeof digest === "string"
      ? `error ${digest}`
      : error instanceof Error
        ? error.message
        : String(error);

  return (
    <main className="mx-auto flex max-w-6xl flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <p className="script-note text-2xl text-primary">well, that wasn&apos;t supposed to happen</p>
      <h1 className="heading-slab mt-1 text-3xl sm:text-4xl">This page hit a bug</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Something went wrong while drawing this page. Try again, or start over with the default
        input.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => retry()} className={button}>
          Try again
        </button>
        {cleanPath ? (
          // A full navigation, so the visualizer starts fresh with its default input.
          <a href={cleanPath} className={secondary}>
            Start over with default input
          </a>
        ) : null}
        <Link href="/" className={secondary}>
          Back home
        </Link>
      </div>

      <div className="mt-6 text-sm text-muted-foreground">
        <FeedbackLink
          className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
          message={`The page crashed (${detail}). I was trying to `}
        >
          Report this problem
        </FeedbackLink>
      </div>
    </main>
  );
}
