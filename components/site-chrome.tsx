import Link from "next/link";
import { NavLinks } from "@/components/NavLinks";
import { FeedbackLink } from "@/components/FeedbackLink";
import { SOCIAL_LINKS } from "@/lib/site";

export function SiteNav() {
  return (
    <header className="border-b border-dashed border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="heading-slab shrink-0 text-xl">
          AlgoThrive
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-dashed border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-5 py-8 text-center">
        <p className="script-note text-lg text-primary">
          built for students who think in pictures
        </p>
        <p className="text-sm text-muted-foreground">
          Made by <span className="font-bold text-foreground">TechThrive</span>
          {SOCIAL_LINKS.youtube || SOCIAL_LINKS.instagram ? ", learn more with us on" : null}
          {SOCIAL_LINKS.youtube ? (
            <>
              {" "}
              <a href={SOCIAL_LINKS.youtube} target="_blank" rel="noopener noreferrer" className={linkClass}>
                YouTube
              </a>
            </>
          ) : null}
          {SOCIAL_LINKS.youtube && SOCIAL_LINKS.instagram ? " and" : null}
          {SOCIAL_LINKS.instagram ? (
            <>
              {" "}
              <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>
                Instagram
              </a>
            </>
          ) : null}
        </p>
        <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
          <FeedbackLink />
          <span>AlgoThrive © 2026</span>
        </div>
      </div>
    </footer>
  );
}

const linkClass = "font-bold text-primary underline-offset-4 hover:underline";
