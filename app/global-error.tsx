"use client";

import { useEffect } from "react";
import { BRAND } from "@/lib/site";

/**
 * Last-resort page for a crash in the root layout itself. It replaces the whole document and
 * doesn't get globals.css, so it uses inline styles in the site's colours.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const buttonStyle = {
    display: "inline-block",
    padding: "10px 20px",
    borderRadius: 6,
    border: `2px solid ${BRAND.ink}`,
    fontSize: 14,
    fontWeight: 700,
    fontFamily: "inherit",
    textDecoration: "none",
    cursor: "pointer",
  } as const;

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          background: BRAND.paper,
          color: BRAND.ink,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <title>Something went wrong | AlgoThrive</title>
        <main>
          <h1 style={{ fontSize: 32, margin: 0 }}>AlgoThrive hit a bug</h1>
          <p style={{ color: BRAND.muted, maxWidth: 420, margin: "12px auto 28px" }}>
            Something went wrong while loading the site. Try again, or go back to the home page.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{ ...buttonStyle, background: BRAND.primary, color: "#fff", boxShadow: `4px 4px 0 0 ${BRAND.ink}` }}
            >
              Try again
            </button>
            {/* A plain link on purpose: the router may be what broke, so do a full page load. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ ...buttonStyle, background: BRAND.card, color: BRAND.ink }}>
              Back home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
