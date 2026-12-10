import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { ALGOS, SORT_GROUPS } from "@/lib/sorting";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Sorting Algorithms | AlgoThrive",
  description:
    "Watch 12 sorting algorithms, from bubble and insertion to merge, quick and heap sort, compare and swap bar by bar, with code in C++, Java and Python.",
  path: "/sorting",
});

export default function SortingPage() {
  return (
    <main className="mx-auto max-w-6xl flex-1 px-5 py-14">
      <Link
        href="/"
        className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
      >
        ← Home
      </Link>
      <h1 className="heading-slab mt-3 text-4xl sm:text-5xl">
        Sorting Algorithms
      </h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Pick an algorithm to watch comparisons, swaps and sorted regions
        animate on the graph-paper canvas, with pseudocode highlighting
        the line that&apos;s executing right now.
      </p>

      {SORT_GROUPS.map((group) => (
        <section key={group.title} className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="heading-slab text-2xl">{group.title}</h2>
            <p className="script-note text-lg text-muted-foreground">{group.note}</p>
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.keys.map((key) => {
              const algo = ALGOS[key];
              return (
                <Link
                  key={key}
                  href={`/sorting/${key}`}
                  className="paper-sheet ink-lift flex flex-col rounded-xl p-5"
                >
                  <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                    {algo.time} · {algo.space} space
                  </span>
                  <h3 className="heading-slab mt-3 text-xl">{algo.name}</h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Properties">
                    <Badge on={algo.stable} yes="Stable" no="Not stable" />
                    <Badge on={algo.inPlace} yes="In-place" no="Extra memory" />
                  </ul>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{algo.blurb}</p>
                  <p className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-bold text-primary">
                    Open visualizer <ArrowRight className="size-4" />
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}

function Badge({ on, yes, no }: { on: boolean; yes: string; no: string }) {
  return (
    <li
      className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold ${
        on ? "border-bar-sorted bg-bar-sorted/15 text-foreground" : "border-border text-muted-foreground"
      }`}
    >
      {on ? yes : no}
    </li>
  );
}
