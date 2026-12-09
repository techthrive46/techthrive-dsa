import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/site";
import { TP_LIST } from "@/lib/twoPointers";

export const metadata: Metadata = pageMetadata({
  title: "Two Pointers & Sliding Window | AlgoThrive",
  description:
    "Pair sum, remove duplicates, max sum of k, shortest subarray and longest substring without repeats, with the pointers and window moving on screen.",
  path: "/two-pointers",
});

export default function TwoPointersPage() {
  return (
    <main className="mx-auto max-w-6xl flex-1 px-5 py-14">
      <Link
        href="/"
        className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
      >
        ← Home
      </Link>
      <h1 className="heading-slab mt-3 text-4xl sm:text-5xl">Two Pointers &amp; Sliding Window</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Two tricks that turn O(n²) array problems into one pass. Watch the pointers close in and the
        window grow and shrink, with the code line that&apos;s running highlighted.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TP_LIST.map((p) => (
          <Link key={p.key} href={`/two-pointers/${p.key}`} className="paper-sheet ink-lift block rounded-xl p-5">
            <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              {p.family} · {p.time}
            </span>
            <h2 className="heading-slab mt-3 text-xl">{p.name}</h2>
            <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{p.blurb}</p>
            <p className="mt-4 flex items-center gap-1.5 text-sm font-bold text-primary">
              Open visualizer <ArrowRight className="size-4" />
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
