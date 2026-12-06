"use client";

import { useSyncExternalStore } from "react";
import { Flag, MessageSquare } from "lucide-react";
import { feedbackUrl } from "@/lib/site";

const pill =
  "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground";

const noSubscription = () => () => {};

/**
 * The current URL in the browser, undefined while prerendering. It isn't kept live (input
 * changes rewrite it with replaceState, which fires no event), so the links below also re-read
 * it on click.
 */
export function usePageUrl(): string | undefined {
  return useSyncExternalStore(
    noSubscription,
    () => window.location.href,
    () => undefined,
  );
}

/**
 * Opens the feedback form with the current page filled in, including the input the student
 * typed (useUrlSync keeps it in the query string). Null while the form isn't configured in
 * lib/site.ts.
 */
function useFeedbackHref(context: { step?: string; message?: string }) {
  return feedbackUrl({ page: usePageUrl(), ...context });
}

/** "Report a wrong step", placed next to Copy link on every visualizer. */
export function ReportStepButton({
  step,
  totalSteps,
  caption,
}: {
  step: number;
  totalSteps: number;
  caption: string;
}) {
  const context = {
    step: `Step ${step + 1} of ${totalSteps}: ${caption}`,
    message: "This step looks wrong because ",
  };
  const href = useFeedbackHref(context);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title="Tell us if this step looks wrong; the page, input and step are filled in for you"
      className={pill}
      // Re-read the URL on click: the student may have changed the input since mount.
      onClick={(e) => {
        const fresh = feedbackUrl({ page: window.location.href, ...context });
        if (fresh) e.currentTarget.href = fresh;
      }}
    >
      <Flag className="size-3.5" />
      Report a wrong step
    </a>
  );
}

/** General feedback link, used in the footer and on the error page. */
export function FeedbackLink({
  className,
  message,
  children = "Send feedback",
}: {
  className?: string;
  message?: string;
  children?: React.ReactNode;
}) {
  const href = useFeedbackHref({ message });
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className ?? "inline-flex items-center gap-1.5 hover:text-foreground"}
      onClick={(e) => {
        const fresh = feedbackUrl({ page: window.location.href, message });
        if (fresh) e.currentTarget.href = fresh;
      }}
    >
      <MessageSquare className="size-3.5" />
      {children}
    </a>
  );
}
