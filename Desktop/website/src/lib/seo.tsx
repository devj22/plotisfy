import type { Metadata } from "next";

export const SITE_URL = "https://www.plotzify.com";
export const SITE_NAME = "Plotzify";
export const SITE_PHONE = "+91-8169693894";

/** Default 1200×630 share image (src/app/og-image.png/route.tsx). */
export const DEFAULT_OG_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: "Plotzify – land for sale in Panvel, Khalapur-Khopoli and Karjat" };

const BRAND_SUFFIX = /(\s*[|–-]\s*Plotzify)+\s*$/i;

/**
 * Page title without the brand: the root layout's template adds " | Plotzify"
 * once. Long titles drop trailing " | …" segments (such as the price), then
 * shorten "for Sale in", "Khalapur - Khopoli" and bracketed notes, to fit
 * about 60 characters including the brand where possible.
 */
export function cleanTitle(raw: string, max = 60 - " | Plotzify".length): string {
  let t = raw.replace(BRAND_SUFFIX, "").replace(/\s+/g, " ").trim();
  while (t.length > max && t.includes(" | ")) t = t.slice(0, t.lastIndexOf(" | ")).trim();
  // Still too long: shorten wording that doesn't change the meaning.
  const shorteners: [RegExp, string][] = [
    [/\s+for Sale in\s+/i, " in "],
    [/\s+-\s+/g, "-"],
    [/\s*\([^)]*\)/g, ""],
  ];
  for (const [re, to] of shorteners) if (t.length > max) t = t.replace(re, to);
  return t;
}

/** Meta description trimmed to about 155 characters at a word boundary. */
export function cleanDescription(raw: string, max = 155): string {
  const d = raw.replace(/\s+/g, " ").trim();
  if (d.length <= max) return d;
  const cut = d.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:–-]+$/, "")}…`;
}

interface PageMetaInput {
  /** Title without the brand (the template adds it), or absolute for the homepage. */
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  images?: { url: string; width?: number; height?: number; alt?: string }[];
  type?: "website" | "article";
}

/** Title, description, canonical, Open Graph and Twitter tags for a page. */
export function pageMeta({ title, description, path, absoluteTitle, images, type = "website" }: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const ogImages = images && images.length > 0 ? images : [DEFAULT_OG_IMAGE];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: SITE_NAME, locale: "en_IN", url: path, title: fullTitle, description, images: ogImages },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ogImages.map((i) => i.url) },
  };
}

/** Renders schema.org JSON-LD. */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here once "<" is escaped.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const absoluteUrl = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/og-image.png`,
  image: `${SITE_URL}/og-image.png`,
  telephone: SITE_PHONE,
  areaServed: ["Panvel", "Khalapur", "Khopoli", "Karjat"].map((name) => ({ "@type": "Place", name })),
  address: { "@type": "PostalAddress", addressRegion: "Maharashtra", addressCountry: "IN" },
};

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#organization` },
};
