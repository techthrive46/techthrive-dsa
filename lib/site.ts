import type { Metadata } from "next";

export const SITE_NAME = "AlgoThrive";

export const SITE_DESCRIPTION =
  "Learn DSA by watching it move. Play, pause and step through sorting, searching, two pointers, hashing, linked lists, trees, graphs, recursion, stacks and queues on animated graph paper.";

/** Every topic, in the order the header and footer list them. */
export const TOPIC_LINKS = [
  { href: "/sorting", label: "Sorting" },
  { href: "/searching", label: "Searching" },
  { href: "/two-pointers", label: "Two Pointers" },
  { href: "/hashing", label: "Hashing" },
  { href: "/linked-lists", label: "Linked Lists" },
  { href: "/trees", label: "Trees" },
  { href: "/graphs", label: "Graphs" },
  { href: "/recursion", label: "Recursion" },
  { href: "/stacks-queues", label: "Stacks & Queues" },
] as const;

/** The live site. */
export const PRODUCTION_URL = "https://algo.arsthrive.com";

/**
 * The site's public origin, used for canonical URLs, Open Graph image URLs, robots.txt and the
 * sitemap. Production builds use PRODUCTION_URL, so preview deployments also point search
 * engines at the live site. `next dev` uses localhost. NEXT_PUBLIC_SITE_URL overrides both.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000")
).replace(/\/+$/, "");

/**
 * TechThrive's channels, linked from the footer. Leave one empty to hide its link.
 */
export const SOCIAL_LINKS = {
  youtube: "https://www.youtube.com/@techthrive-46",
  instagram: "https://www.instagram.com/tech._thrive/",
} as const;

/**
 * The Google Form that receives feedback and "this step looks wrong" reports. While `url`
 * is empty, every feedback button stays hidden.
 *
 * Setup: make a form with short-answer questions "Page", "Step" and "What happened", plus
 * any others you want. In the form editor open ⋮ → "Get pre-filled link", type a word in each
 * of those three questions, click "Get link", and copy it. From that link, put the part before
 * "?" in `url` (it ends in /viewform), and each "entry.<number>" in `fields` below.
 */
export const FEEDBACK_FORM = {
  url: "https://docs.google.com/forms/d/e/1FAIpQLScnhXKUn9ltD47AHZgwu8LkES89p3_r4c6b1jjGcMVVJP7_kg/viewform",
  fields: {
    page: "entry.1510747714", // "Page": the full page URL, input included
    step: "entry.1004966108", // "Step": e.g. "Step 12 of 52: Swap 9 and 4"
    message: "entry.1022015064", // "What happened?": a starter line the student completes
  },
} as const;

/**
 * A link to the feedback form with whatever context we have filled in, or null while the form
 * isn't configured. Fields whose entry id is empty are simply left out.
 */
export function feedbackUrl(context: {
  page?: string;
  step?: string;
  message?: string;
}): string | null {
  if (!FEEDBACK_FORM.url) return null;
  const params = new URLSearchParams({ usp: "pp_url" });
  for (const key of ["page", "step", "message"] as const) {
    const entry = FEEDBACK_FORM.fields[key];
    const value = context[key];
    if (entry && value) params.set(entry, value);
  }
  return `${FEEDBACK_FORM.url}?${params}`;
}

/** The palette from globals.css, as hex for places that can't read CSS variables (OG images, manifest). */
export const BRAND = {
  paper: "#f7edc4",
  card: "#fdf6dc",
  ink: "#0f0d08",
  primary: "#4174fa",
  muted: "#575246",
  grid: "#b6dcc6",
  compare: "#efa810",
  swap: "#e62c2c",
  sorted: "#20a04e",
} as const;

/**
 * Title, description, canonical URL and social tags for one page. Each page sets its own
 * Open Graph and Twitter title, so a shared link previews that page rather than the home page.
 * The canonical URL never includes the query, so `?arr=…` share links don't count as duplicates.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

/** schema.org data for one visualizer page, read by search engines and AI answer engines. */
export function learningResourceJsonLd({
  name,
  description,
  path,
}: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: `${name} Visualizer`,
    description,
    url: `${SITE_URL}${path}`,
    inLanguage: "en",
    isAccessibleForFree: true,
    learningResourceType: ["Interactive visualization", "Study notes"],
    educationalLevel: "Beginner",
    teaches: name,
    about: { "@type": "Thing", name: "Data structures and algorithms" },
    provider: { "@type": "Organization", name: "ArsThrive", url: SITE_URL },
  };
}

/** schema.org data for the home page: the site and the web app itself. */
export function siteJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      creator: { "@type": "Organization", name: "ArsThrive" },
    },
  ];
}
