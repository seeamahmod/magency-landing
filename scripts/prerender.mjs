// Static prerender: renders every route in both languages to real HTML (great for SEO and first paint),
// then writes sitemap.xml, robots.txt and hosting security-header configs.
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DIST = path.resolve("dist");
const SSR = path.resolve("dist-ssr/entry-server.js");

const { render, getSeo, headHtml, STATIC_PATHS, SITE_URL, LANGS, localePath } = await import(pathToFileURL(SSR).href);
const template = await readFile(path.join(DIST, "index.html"), "utf8");
const headers = JSON.parse(await readFile(path.resolve("security-headers.json"), "utf8"));

function page(lang, neutralPath, url) {
  const seo = getSeo(lang, neutralPath);
  return template
    .replace('<html lang="es">', `<html lang="${lang}">`)
    .replace("<!--app-head-->", headHtml(seo))
    .replace("<!--app-html-->", render(url));
}

let count = 0;
for (const lang of LANGS) {
  for (const p of STATIC_PATHS) {
    const url = localePath(lang, p);
    const file = path.join(DIST, url === "/" ? "index.html" : `${url.slice(1)}/index.html`);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, page(lang, p, url));
    count++;
  }
}
// 404 pages (served by the host for unknown URLs).
await writeFile(path.join(DIST, "404.html"), page("es", "/404", "/404"));
await mkdir(path.join(DIST, "en"), { recursive: true });
await writeFile(path.join(DIST, "en/404.html"), page("en", "/404", "/en/404"));

// sitemap.xml with hreflang alternates
const today = new Date().toISOString().slice(0, 10);
const urls = STATIC_PATHS.flatMap((p) =>
  LANGS.map((lang) => {
    const alts = LANGS.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${localePath(l, p)}"/>`,
    ).join("\n");
    return `  <url>\n    <loc>${SITE_URL}${localePath(lang, p)}</loc>\n    <lastmod>${today}</lastmod>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${localePath("es", p)}"/>\n    <priority>${p === "/" ? "1.0" : "0.8"}</priority>\n  </url>`;
  }),
);
await writeFile(
  path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`,
);
await writeFile(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Security headers for Netlify / Cloudflare Pages (_headers) and Vercel (vercel.json).
const lines = Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`);
await writeFile(
  path.join(DIST, "_headers"),
  `/*\n${lines.join("\n")}\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/images/*\n  Cache-Control: public, max-age=2592000\n`,
);
await writeFile(path.join(DIST, "_redirects"), "/blog /projects 301\n/en/blog /en/projects 301\n");
await writeFile(
  path.resolve("vercel.json"),
  JSON.stringify(
    {
      framework: "vite",
      buildCommand: "npm run build",
      outputDirectory: "dist",
      cleanUrls: true,
      trailingSlash: false,
      redirects: [
        { source: "/blog", destination: "/projects", permanent: true },
        { source: "/en/blog", destination: "/en/projects", permanent: true },
      ],
      headers: [
        { source: "/(.*)", headers: Object.entries(headers).map(([key, value]) => ({ key, value })) },
        { source: "/assets/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      ],
    },
    null,
    2,
  ) + "\n",
);

await rm(path.resolve("dist-ssr"), { recursive: true, force: true });
console.log(`✓ Prerendered ${count} pages + 404s, sitemap.xml, robots.txt, _headers, vercel.json`);
