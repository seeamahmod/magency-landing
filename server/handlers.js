// Framework-agnostic form handlers. Used by the Vercel functions in /api and by the local
// dev/preview servers, so the exact same validation and abuse protection runs everywhere.
//
// Delivery: Resend email API (https://resend.com) via fetch — no extra dependencies.
// Env vars (server-side only, never prefixed with VITE_):
//   RESEND_API_KEY      required in production
//   FORM_TO_EMAIL       inbox that receives contact messages (and newsletter sign-ups if no audience)
//   FORM_FROM_EMAIL     verified sender, e.g. "MagencyINC <forms@yourdomain.com>"
//   RESEND_AUDIENCE_ID  optional: newsletter emails are added to this Resend audience
//   ALLOWED_ORIGINS     optional comma-separated extra origins allowed to POST (e.g. preview URLs)
import { validateContact, validateNewsletter } from "../src/lib/validation.js";

export const MAX_BODY_BYTES = 10 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = { contact: 5, newsletter: 5 };

// Best-effort in-memory limiter (per server instance). For multi-region production traffic,
// back this with a shared store (e.g. Upstash Redis / Vercel KV) — same interface.
const hits = new Map();
function rateLimit(kind, ip) {
  const key = `${kind}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW[kind]) {
    hits.set(key, recent);
    return Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return 0;
}

const json = (status, body, headers = {}) => ({ status, body, headers });

/** Same-origin check (CSRF defence): the browser's Origin must match the host serving the API. */
function originAllowed(origin, host) {
  if (!origin) return false;
  let o;
  try {
    o = new URL(origin);
  } catch {
    return false;
  }
  if (host && o.host === host) return true;
  const extra = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return extra.includes(o.origin);
}

/** Header-injection-safe single line (for subject / reply-to). */
const oneLine = (s) => String(s).replace(/[\r\n]+/g, " ").slice(0, 200);

async function resend(path, payload) {
  const res = await fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

function deliveryConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.FORM_TO_EMAIL && process.env.FORM_FROM_EMAIL);
}
const isProduction = () => process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production";

async function deliverContact(d) {
  if (!deliveryConfigured()) {
    if (isProduction()) throw new Error("Form delivery is not configured");
    console.info("[forms] contact (delivery not configured, logged only):", { ...d, message: `${d.message.length} chars` });
    return;
  }
  // Plain text only: user input is never interpreted as HTML.
  const text = [
    `Name: ${d.firstName} ${d.lastName}`,
    `Email: ${d.email}`,
    `Phone: ${d.phone || "—"}`,
    "",
    d.message || "(no message)",
  ].join("\n");
  await resend("/emails", {
    from: process.env.FORM_FROM_EMAIL,
    to: [process.env.FORM_TO_EMAIL],
    reply_to: d.email,
    subject: oneLine(`New enquiry from ${d.firstName} ${d.lastName}`),
    text,
  });
}

async function deliverNewsletter({ email }) {
  if (!process.env.RESEND_API_KEY || (!process.env.RESEND_AUDIENCE_ID && !deliveryConfigured())) {
    if (isProduction()) throw new Error("Newsletter delivery is not configured");
    console.info("[forms] newsletter (delivery not configured, logged only)");
    return;
  }
  if (process.env.RESEND_AUDIENCE_ID) {
    await resend(`/audiences/${encodeURIComponent(process.env.RESEND_AUDIENCE_ID)}/contacts`, {
      email,
      unsubscribed: false,
    });
  } else {
    await resend("/emails", {
      from: process.env.FORM_FROM_EMAIL,
      to: [process.env.FORM_TO_EMAIL],
      subject: "New newsletter sign-up",
      text: `Email: ${email}`,
    });
  }
}

/**
 * @param {"contact"|"newsletter"} kind
 * @param {{ method: string, headers: Record<string,string|undefined>, ip: string, rawBody: string }} req
 */
export async function handleForm(kind, req) {
  const noStore = { "Cache-Control": "no-store" };
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" }, { Allow: "POST", ...noStore });
  if (!originAllowed(req.headers.origin, req.headers.host)) return json(403, { error: "forbidden" }, noStore);
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) return json(415, { error: "unsupported_media_type" }, noStore);
  if (req.tooLarge || Buffer.byteLength(req.rawBody || "", "utf8") > MAX_BODY_BYTES)
    return json(413, { error: "payload_too_large" }, { Connection: "close", ...noStore });

  let body;
  try {
    body = JSON.parse(req.rawBody || "{}");
  } catch {
    return json(400, { error: "invalid_json" }, noStore);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "invalid_body" }, noStore);

  // Honeypot fields: accept silently so bots learn nothing, but never deliver.
  if (body.website || body.company_url) return json(200, { ok: true }, noStore);

  const { data, errors } = kind === "contact" ? validateContact(body) : validateNewsletter(body);
  if (Object.keys(errors).length) return json(422, { error: "validation_failed", fields: errors }, noStore);

  // Only deliverable submissions count toward the limit, so typos never lock a real person out.
  const retryAfter = rateLimit(kind, req.ip || "unknown");
  if (retryAfter) return json(429, { error: "too_many_requests" }, { "Retry-After": String(retryAfter), ...noStore });

  try {
    if (kind === "contact") await deliverContact(data);
    else await deliverNewsletter(data);
  } catch (err) {
    console.error(`[forms] ${kind} delivery failed:`, err.message); // never echo internals to the client
    return json(502, { error: "delivery_failed" }, noStore);
  }
  return json(200, { ok: true }, noStore);
}

/** Adapter for Node's http.IncomingMessage / ServerResponse (dev, preview, Vercel). */
export function nodeHandler(kind) {
  return async (req, res) => {
    let parsed;
    try {
      parsed = req.body; // Vercel exposes a lazy, auto-parsing getter that throws on malformed JSON
    } catch {
      parsed = "{malformed";
    }
    let rawBody = typeof parsed === "string" ? parsed : null;
    if (rawBody === null && parsed && typeof parsed === "object") rawBody = Buffer.isBuffer(parsed) ? parsed.toString("utf8") : JSON.stringify(parsed);
    let tooLarge = false;
    if (rawBody === null) {
      rawBody = await new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        const onData = (c) => {
          size += c.length;
          if (size > MAX_BODY_BYTES) {
            // Stop buffering, answer 413 right away; the rest is discarded and the socket closed.
            tooLarge = true;
            req.off("data", onData);
            req.resume();
            resolve("");
          } else chunks.push(c);
        };
        req.on("data", onData);
        req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
        req.on("error", reject);
      });
    }
    const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    const ip = req.headers["x-real-ip"] || fwd || req.socket?.remoteAddress || "unknown";
    const { status, body, headers } = await handleForm(kind, {
      method: req.method,
      headers: req.headers,
      ip: String(ip),
      rawBody,
      tooLarge,
    });
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", ...headers });
    res.end(JSON.stringify(body));
  };
}
