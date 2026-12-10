import { Check, Info, MessageCircleQuestion, X } from "lucide-react";
import type { Guide } from "@/lib/guides/types";
import { JsonLd } from "@/components/JsonLd";
import { learningResourceJsonLd } from "@/lib/site";

/**
 * Study notes under each visualizer: complexity cases, when to use it, and interview questions.
 * A server component, so the text is in the page's HTML for search engines and readers alike.
 */
export function AlgorithmGuide({ name, guide, path }: { name: string; guide: Guide; path: string }) {
  return (
    <section
      aria-labelledby="guide-heading"
      className="mx-auto w-full max-w-6xl px-5 pt-4 pb-14"
    >
      <JsonLd data={learningResourceJsonLd({ name, description: guide.summary, path })} />
      <div className="flex flex-wrap items-end justify-between gap-2 border-t border-dashed border-border pt-10">
        <h2 id="guide-heading" className="heading-slab text-2xl sm:text-3xl">
          {name}: study notes
        </h2>
        <p className="script-note text-xl text-primary">the bits interviewers ask about</p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-5">
          <div className="paper-sheet rounded-xl p-5">
            <h3 className="heading-slab text-lg">Complexity</h3>
            <dl className="mt-3 divide-y divide-dashed divide-border text-sm">
              {guide.complexity.map((row) => (
                <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2">
                  <dt className="font-bold">{row.label}</dt>
                  <dd className="text-right">
                    <span className="font-mono font-bold text-primary">{row.value}</span>
                    {row.note ? (
                      <span className="block text-xs text-muted-foreground">{row.note}</span>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="paper-sheet rounded-xl p-5">
            <h3 className="heading-slab text-lg">When to use it</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {guide.whenToUse.map((item) => (
                <li key={item} className="flex gap-2">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--bar-sorted)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <h3 className="heading-slab mt-5 text-lg">When not to</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {guide.avoidWhen.map((item) => (
                <li key={item} className="flex gap-2">
                  <X aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--bar-swap)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {guide.note ? (
              <p className="mt-5 flex gap-2 rounded-lg border border-border bg-background/60 p-3 text-sm text-muted-foreground">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{guide.note}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="paper-sheet rounded-xl p-5">
          <h3 className="heading-slab flex items-center gap-2 text-lg">
            <MessageCircleQuestion aria-hidden className="size-5 text-primary" />
            Interview questions
          </h3>
          <div className="mt-3 divide-y divide-dashed divide-border">
            {guide.interview.map(({ q, a }) => (
              <details key={q} className="group py-3">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">
                  <span>{q}</span>
                  <span
                    aria-hidden
                    className="mt-0.5 shrink-0 font-mono text-primary transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Tap a question to see a model answer. Try answering out loud first.
          </p>
        </div>
      </div>
    </section>
  );
}
