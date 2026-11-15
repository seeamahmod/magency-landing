import { useEffect } from "react";
import { getSeo } from "../seo.js";

function upsert(selector, create) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  return el;
}

function setMeta(attr, key, content) {
  const el = upsert(`meta[${attr}="${key}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute(attr, key);
    return m;
  });
  el.setAttribute("content", content);
}

function setLink(rel, href, hreflang) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  const el = upsert(sel, () => {
    const l = document.createElement("link");
    l.rel = rel;
    if (hreflang) l.hreflang = hreflang;
    return l;
  });
  el.href = href;
}

/** Keeps <head> in sync on client-side navigation (initial values come from the prerendered HTML). */
export default function Seo({ lang, path }) {
  useEffect(() => {
    const s = getSeo(lang, path);
    document.documentElement.lang = lang;
    document.title = s.title;
    setMeta("name", "description", s.description);
    setMeta("name", "robots", s.notFound ? "noindex, follow" : "index, follow, max-image-preview:large");
    setMeta("property", "og:title", s.title);
    setMeta("property", "og:description", s.description);
    setMeta("property", "og:url", s.canonical);
    setMeta("property", "og:image", s.image);
    setMeta("property", "og:type", s.type);
    setMeta("property", "og:locale", s.locale);
    setMeta("name", "twitter:title", s.title);
    setMeta("name", "twitter:description", s.description);
    setMeta("name", "twitter:image", s.image);
    setLink("canonical", s.canonical);
    s.alternates.forEach((a) => setLink("alternate", a.href, a.lang));
    setLink("alternate", s.xDefault, "x-default");
  }, [lang, path]);
  return null;
}
