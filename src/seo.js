// Per-route SEO metadata, shared by the client <Seo> component and the build-time prerenderer.
import { dictionaries, localePath, LANGS } from "./i18n/index.jsx";

export const SITE_URL = (import.meta.env?.VITE_SITE_URL || "https://www.magencyinc.com").replace(/\/$/, "");
export const SITE_NAME = "MagencyINC";

export const POST_SLUGS = ["techflow-app", "pure-organic", "urban-wear"];

// Each photo is used exactly once on the site. These are the inner-page heroes (also used as og:image).
export const PAGE_IMAGES = {
  "/": "/images/hero.webp",
  "/services": "/images/page-services.webp",
  "/projects": "/images/page-projects.webp",
  "/about": "/images/page-about.webp",
  "/pricing": "/images/page-pricing.webp",
  "/contact": "/images/page-contact.webp",
  "/faq": "/images/page-faq.webp",
};
export const POST_IMAGES = {
  "techflow-app": "/images/post-techflow.webp",
  "pure-organic": "/images/post-pure-organic.webp",
  "urban-wear": "/images/post-urban-wear.webp",
};
// Case-study cards on /projects (the home page cards use blog-1..3).
export const PROJECT_IMAGES = {
  "techflow-app": "/images/project-techflow.webp",
  "pure-organic": "/images/project-pure-organic.webp",
  "urban-wear": "/images/project-urban-wear.webp",
};

/** Every language-neutral path that should be prerendered and listed in the sitemap. */
export const STATIC_PATHS = [
  "/",
  "/services",
  "/projects",
  "/about",
  "/pricing",
  "/contact",
  "/faq",
  "/privacy",
  "/terms",
  ...POST_SLUGS.map((s) => `/blog/${s}`),
];

const PAGE_KEY = {
  "/services": "services",
  "/projects": "projects",
  "/about": "about",
  "/pricing": "pricing",
  "/contact": "contact",
  "/faq": "faq",
  "/privacy": "privacy",
  "/terms": "terms",
};

export function getSeo(lang, path) {
  const t = dictionaries[lang];
  let title = t.seo.homeTitle;
  let description = t.seo.homeDesc;
  let image = "/images/hero.webp";
  let type = "website";
  let notFound = false;

  const post = path.match(/^\/blog\/([a-z0-9-]+)$/);
  if (path === "/") {
    // defaults
  } else if (PAGE_KEY[path]) {
    const p = t.pages[PAGE_KEY[path]];
    title = p.seoTitle;
    description = p.seoDesc;
    image = PAGE_IMAGES[path] ?? image;
  } else if (post && t.posts[post[1]]) {
    const p = t.posts[post[1]];
    title = `${p.title} — ${p.category} | ${SITE_NAME}`;
    description = p.excerpt;
    image = POST_IMAGES[post[1]];
    type = "article";
  } else {
    title = t.pages.notFound.seoTitle;
    description = t.pages.notFound.text;
    notFound = true;
  }

  const alternates = LANGS.map((l) => ({ lang: l, href: SITE_URL + localePath(l, path) }));
  return {
    lang,
    title,
    description,
    type,
    notFound,
    canonical: SITE_URL + localePath(lang, path),
    image: SITE_URL + image,
    locale: t.seo.locale,
    alternates,
    xDefault: SITE_URL + localePath("es", path),
  };
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Organization structured data (JSON-LD). `<` is escaped so the payload can never close the script tag. */
export function jsonLd(lang) {
  const t = dictionaries[lang];
  const data = {
    "@context": "https://schema.org",
    "@type": "MarketingAgency",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo-dark.svg`,
    image: `${SITE_URL}/images/hero.webp`,
    description: t.seo.homeDesc,
    email: t.contact.email,
    telephone: "+1-800-987-6543",
    priceRange: "$500 - $1500+",
    aggregateRating: { "@type": "AggregateRating", ratingValue: "5", reviewCount: "6" },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Static <head> markup for prerendered HTML. */
export function headHtml(seo) {
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    seo.notFound ? `<meta name="robots" content="noindex, follow" />` : `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${esc(seo.canonical)}" />`,
    ...seo.alternates.map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${esc(a.href)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${esc(seo.xDefault)}" />`,
    `<meta property="og:type" content="${seo.type}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${esc(seo.canonical)}" />`,
    `<meta property="og:image" content="${esc(seo.image)}" />`,
    `<meta property="og:locale" content="${seo.locale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${esc(seo.image)}" />`,
    `<script type="application/ld+json">${jsonLd(seo.lang)}</script>`,
  ];
  return tags.join("\n    ");
}
