import { createContext, useContext } from "react";
import es from "./es.js";
import en from "./en.js";

export const LANGS = ["es", "en"];
export const DEFAULT_LANG = "es";
export const dictionaries = { es, en };

const LangContext = createContext({ lang: DEFAULT_LANG, t: es });

export function LangProvider({ lang, children }) {
  const value = { lang, t: dictionaries[lang] ?? es };
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Prefix a site path with the language segment ("/en/…" for English, bare for Spanish). */
export function localePath(lang, path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === DEFAULT_LANG) return clean;
  return clean === "/" ? `/${lang}` : `/${lang}${clean}`;
}

/** Split a pathname into its language and the language-neutral remainder. */
export function splitLocale(pathname) {
  const m = pathname.match(/^\/(en)(\/.*)?$/);
  if (m) return { lang: m[1], path: m[2] || "/" };
  return { lang: DEFAULT_LANG, path: pathname || "/" };
}
