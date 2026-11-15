// Production-like static server for the prerendered build: clean URLs, real 404s and the same
// security headers the hosting config ships with. Usage: node scripts/serve.mjs [port]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { nodeHandler } from "../server/handlers.js";

const ROOT = path.resolve("dist");
const PORT = Number(process.argv[2] || process.env.PORT || 4173);
const HEADERS = JSON.parse(await readFile(path.resolve("security-headers.json"), "utf8"));
delete HEADERS["Strict-Transport-Security"]; // HSTS only makes sense over HTTPS
HEADERS["Content-Security-Policy"] = HEADERS["Content-Security-Policy"].replace("; upgrade-insecure-requests", "");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
};

async function resolveFile(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, "");
  const abs = path.join(ROOT, clean);
  if (!abs.startsWith(ROOT)) return null; // path traversal guard
  for (const candidate of [abs, path.join(abs, "index.html"), `${abs}.html`]) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      /* try next */
    }
  }
  return null;
}

const api = {
  "/api/contact": nodeHandler("contact"),
  "/api/newsletter": nodeHandler("newsletter"),
};

createServer(async (req, res) => {
  const cleanPath = new URL(req.url, "http://localhost").pathname.replace(/\/$/, "");
  const apiRoute = api[cleanPath];
  if (apiRoute) return apiRoute(req, res);
  const redirect = { "/blog": "/projects", "/en/blog": "/en/projects" }[cleanPath];
  if (redirect) return res.writeHead(301, { Location: redirect }).end();
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let status = 200;
  const { pathname } = new URL(req.url, "http://localhost");
  let file = await resolveFile(pathname);
  if (!file) {
    status = 404;
    file = path.join(ROOT, pathname.startsWith("/en/") ? "en/404.html" : "404.html");
  }
  const body = await readFile(file);
  const cache = pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache";
  res.writeHead(status, { ...HEADERS, "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": cache });
  res.end(req.method === "HEAD" ? undefined : body);
}).listen(PORT, () => console.log(`Serving dist on http://localhost:${PORT}`));
