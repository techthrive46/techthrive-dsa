/**
 * The study notes shown under each visualizer. Written for students preparing for placements:
 * plain words, the cases worth memorising, and the questions interviewers actually ask.
 */
export type Guide = {
  /**
   * One sentence for search results and link previews (the page's meta description).
   * Kept under 160 characters so Google doesn't cut it off; a test enforces this.
   */
  summary: string;
  /** Best / average / worst case and space, or per-operation costs for data structures. */
  complexity: { label: string; value: string; note?: string }[];
  /** Where this algorithm is the right tool. */
  whenToUse: string[];
  /** Where it isn't. */
  avoidWhen: string[];
  /** Something specific about how this site's visualizer behaves, if worth knowing. */
  note?: string;
  /** Interview questions with short model answers. */
  interview: { q: string; a: string }[];
};
