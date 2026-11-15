import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLang, localePath, splitLocale } from "../i18n/index.jsx";
import { Menu, Close, Language } from "./icons/index.js";

const NAV = [
  ["home", "/"],
  ["services", "/services"],
  ["projects", "/projects"],
  ["about", "/about"],
  ["pricing", "/pricing"],
];

export default function Header() {
  const { lang, t } = useLang();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const otherLang = lang === "es" ? "en" : "es";
  const switchHref = localePath(otherLang, splitLocale(pathname).path);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", open);
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const rememberLang = () => {
    try {
      localStorage.setItem("lang", otherLang);
    } catch {
      /* storage unavailable — ignore */
    }
  };

  return (
    <>
    <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""} ${open ? "is-open" : ""}`}>
      <div className="site-header__inner container">
        <Link to={localePath(lang, "/")} className="site-header__logo" aria-label={`MagencyINC — ${t.nav.home}`}>
          <img src="/images/logo-white.svg" alt="MagencyINC" width="167" height="30" />
        </Link>

        <nav className="site-nav" aria-label="Principal">
          <ul>
            {NAV.map(([key, to]) => (
              <li key={key}>
                <NavLink to={localePath(lang, to)} end={to === "/"} className="site-nav__link">
                  {t.nav[key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <Link
            to={switchHref}
            className="lang-switch"
            hrefLang={otherLang}
            lang={otherLang}
            onClick={rememberLang}
            aria-label={`${t.nav.language}: ${t.switchTo}`}
          >
            <Language width={16} height={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{otherLang.toUpperCase()}</span>
          </Link>
          <Link to={localePath(lang, "/contact")} className="glass-pill site-header__cta">
            {t.nav.cta}
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close width={22} height={22} strokeWidth={1.75} /> : <Menu width={22} height={22} strokeWidth={1.75} />}
          </button>
        </div>
      </div>
    </header>

    {/* Sibling of <header>, not a child: the header's backdrop-filter/transform would otherwise
        become the containing block for this fixed overlay and squash it into the header bar. */}
    <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <nav aria-label="Móvil">
          <ul>
            {NAV.map(([key, to], i) => (
              <li key={key} style={{ "--i": i }}>
                <NavLink to={localePath(lang, to)} end={to === "/"}>
                  {t.nav[key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Link to={localePath(lang, "/contact")} className="mobile-menu__cta">
          {t.nav.cta}
        </Link>
      </div>
    </>
  );
}
