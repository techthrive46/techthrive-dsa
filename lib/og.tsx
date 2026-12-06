import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND, SITE_NAME } from "@/lib/site";

export const OG_ALT = "AlgoThrive: an animated, step-by-step algorithm visualizer";

/** Bar heights and colours for the little "sorting in progress" chart on every card. */
const BARS: { h: number; color: string }[] = [
  { h: 150, color: BRAND.primary },
  { h: 80, color: BRAND.primary },
  { h: 230, color: BRAND.compare },
  { h: 120, color: BRAND.compare },
  { h: 60, color: BRAND.primary },
  { h: 190, color: BRAND.primary },
  { h: 270, color: BRAND.sorted },
  { h: 310, color: BRAND.sorted },
];

/**
 * Archivo has no glyphs for these, and the image renderer would try to download a fallback
 * font from Google during the build. Spell them out instead.
 */
const MISSING_GLYPHS: Record<string, string> = { "√": "sqrt ", "ⁿ": "^n" };
const plain = (text: string) => text.replace(/[√ⁿ]/g, (c) => MISSING_GLYPHS[c] ?? c);

function clip(text: string, max: number): string {
  text = plain(text);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** The site's Archivo at the three weights the card uses; see assets/fonts/README.md. */
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700 | 800; style: "normal" }[]> | null =
  null;
function loadFonts() {
  fonts ??= Promise.all(
    ([400, 700, 800] as const).map(async (weight) => ({
      name: "Archivo",
      data: await readFile(join(process.cwd(), "assets/fonts", `Archivo-${weight}.ttf`)),
      weight,
      style: "normal" as const,
    })),
  );
  return fonts;
}

/**
 * The 1200×630 social preview card: graph paper, a topic label, the page title, a one-line
 * summary and a bar chart mid-sort, in the site's colours.
 */
export async function ogImage({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 64,
          backgroundColor: BRAND.paper,
          backgroundImage: `linear-gradient(${BRAND.grid} 1px, transparent 1px), linear-gradient(90deg, ${BRAND.grid} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
          color: BRAND.ink,
          fontFamily: "Archivo",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            backgroundColor: BRAND.card,
            border: `3px solid ${BRAND.ink}`,
            borderRadius: 20,
            boxShadow: `10px 10px 0 0 ${BRAND.ink}`,
            padding: "52px 56px",
          }}
        >
          <div style={{ flex: 1, display: "flex", flexDirection: "column", paddingRight: 40 }}>
            <div
              style={{
                display: "flex",
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: 3,
                textTransform: "uppercase",
                color: BRAND.primary,
              }}
            >
              {eyebrow}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 14,
                fontSize: title.length > 22 ? 64 : 80,
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: -2,
              }}
            >
              {plain(title)}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontSize: 28,
                lineHeight: 1.35,
                color: BRAND.muted,
              }}
            >
              {clip(subtitle, 150)}
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ display: "flex", fontSize: 36, fontWeight: 800 }}>{SITE_NAME}</div>
              <div style={{ display: "flex", fontSize: 24, color: BRAND.muted }}>
                play · pause · step back
              </div>
            </div>
          </div>

          <div
            style={{
              width: 330,
              display: "flex",
              alignItems: "flex-end",
              gap: 12,
              borderBottom: `3px solid ${BRAND.ink}`,
              paddingBottom: 4,
            }}
          >
            {BARS.map((bar, i) => (
              <div
                key={i}
                style={{
                  width: 30,
                  height: bar.h,
                  backgroundColor: bar.color,
                  border: `2px solid ${BRAND.ink}`,
                  borderRadius: 4,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts() },
  );
}
