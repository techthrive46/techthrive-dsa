/** Deterministic random numbers (mulberry32), so a failing case can be reproduced. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(next: () => number, min: number, max: number) {
  return min + Math.floor(next() * (max - min + 1));
}

/** `count` random integer arrays within the given size and value limits. */
export function randomArrays(
  seed: number,
  count: number,
  { minSize, maxSize, minValue, maxValue }: { minSize: number; maxSize: number; minValue: number; maxValue: number },
) {
  const next = rng(seed);
  return Array.from({ length: count }, () =>
    Array.from({ length: randInt(next, minSize, maxSize) }, () => randInt(next, minValue, maxValue)),
  );
}

export const ascending = (a: number[]) => [...a].sort((x, y) => x - y);
