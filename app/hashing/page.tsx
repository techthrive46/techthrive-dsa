import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/site";
import { HASH_OP_LIST } from "@/lib/hashing";

export const metadata: Metadata = pageMetadata({
  title: "Hashing | AlgoThrive",
  description:
    "See how hash tables work: key % m, collisions, separate chaining and linear probing, plus Two Sum and frequency counting with a hash map.",
  path: "/hashing",
});

export default function HashingPage() {
  return (
    <main className="mx-auto max-w-6xl flex-1 px-5 py-14">
      <Link
        href="/"
        className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
      >
        ← Home
      </Link>
      <h1 className="heading-slab mt-3 text-4xl sm:text-5xl">Hashing</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        You use HashMap every day. Here&apos;s what happens inside: where each key lands, what a
        collision looks like, and how a map turns a search into a single lookup.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {HASH_OP_LIST.map((op) => (
          <Link key={op.key} href={`/hashing/${op.key}`} className="paper-sheet ink-lift block rounded-xl p-5">
            <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              {op.time} · {op.space} space
            </span>
            <h2 className="heading-slab mt-3 text-xl">{op.name}</h2>
            <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{op.blurb}</p>
            <p className="mt-4 flex items-center gap-1.5 text-sm font-bold text-primary">
              Open visualizer <ArrowRight className="size-4" />
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
