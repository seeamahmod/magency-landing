// Browser side of the forms. Defence-in-depth only — server/handlers.js re-validates everything.
export { LIMITS, clean, isEmail, validateContact } from "./validation.js";

/** Bot heuristics: hidden honeypot filled, or the form was submitted implausibly fast. */
export function looksLikeBot(honeypot, renderedAt) {
  return Boolean(honeypot) || Date.now() - renderedAt < 2500;
}

const lastSent = new Map();
/** Per-form cooldown so a user (or a script in the page) can't spam submissions. */
export function rateLimited(key, ms = 30_000) {
  const now = Date.now();
  if (now - (lastSent.get(key) ?? 0) < ms) return true;
  lastSent.set(key, now);
  return false;
}

/**
 * POST JSON to the site's own API (`/api/contact`, `/api/newsletter`).
 * VITE_FORM_ENDPOINT can override it with another HTTPS endpoint (the kind is sent in the body).
 */
export async function submitForm(kind, payload) {
  const override = import.meta.env.VITE_FORM_ENDPOINT;
  const url = new URL(override || `/api/${kind}`, window.location.origin);
  if (url.origin !== window.location.origin && url.protocol !== "https:") throw new Error("Insecure endpoint");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ kind, ...payload }),
      credentials: "omit",
      referrerPolicy: "strict-origin-when-cross-origin",
      signal: controller.signal,
    });
    return res.ok ? "ok" : res.status === 429 ? "slow" : "error";
  } finally {
    clearTimeout(timer);
  }
}
