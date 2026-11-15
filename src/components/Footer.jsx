import { useRef, useState } from "react";
import { useLang } from "../i18n/index.jsx";
import { LLink, Reveal } from "./ui.jsx";
import { Envelope, ArrowRight } from "./icons/index.js";
import { clean, isEmail, looksLikeBot, rateLimited, submitForm, LIMITS } from "../lib/forms.js";

const ABOUT_TO = ["/about", "/contact", "/pricing"];
const SUPPORT_TO = ["/privacy", "/terms", "/faq", "/contact"];

const PAYMENTS = [
  ["pay-sofort.webp", "Sofort", 49, 20],
  ["pay-giropay.svg", "giropay", 47, 20],
  ["pay-eps.webp", "EPS", 31, 20],
  ["pay-mastercard.webp", "Mastercard", 26, 20],
  ["pay-paypal.webp", "PayPal", 20, 20],
  ["pay-visa.webp", "Visa", 36, 20],
  ["pay-amex.svg", "American Express", 20, 20],
];

function Newsletter() {
  const { t } = useLang();
  const [state, setState] = useState("idle");
  const renderedAt = useRef(Date.now());

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = clean(form.email.value, LIMITS.email).toLowerCase();
    if (looksLikeBot(form.website.value, renderedAt.current)) return setState("ok"); // silently drop bots
    if (!isEmail(email)) return setState("bad");
    if (rateLimited("newsletter")) return setState("ok");
    setState("sending");
    try {
      const result = await submitForm("newsletter", { email });
      setState(result === "ok" ? "ok" : "bad");
      if (result === "ok") form.reset();
    } catch {
      setState("bad");
    }
  };

  return (
    <form className="newsletter" onSubmit={onSubmit} noValidate>
      <label className="newsletter__field">
        <Envelope width={18} height={18} strokeWidth={1.5} aria-hidden="true" />
        <span className="sr-only">{t.footer.newsletterPh}</span>
        <input
          type="email"
          name="email"
          required
          maxLength={LIMITS.email}
          autoComplete="email"
          inputMode="email"
          placeholder={t.footer.newsletterPh}
          aria-invalid={state === "bad"}
          aria-describedby="newsletter-status"
        />
      </label>
      {/* Honeypot: invisible to people, tempting to bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <button type="submit" className="newsletter__submit" aria-label={t.footer.newsletterSubmit} disabled={state === "sending"}>
        <ArrowRight width={16} height={16} strokeWidth={1.75} />
      </button>
      <p id="newsletter-status" className={`newsletter__status is-${state}`} role="status" aria-live="polite">
        {state === "ok" ? t.footer.newsletterOk : state === "bad" ? t.footer.newsletterBad : ""}
      </p>
    </form>
  );
}

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <Reveal className="site-footer__brand">
            <LLink to="/" aria-label="MagencyINC">
              <img src="/images/logo-dark.svg" alt="MagencyINC" width="250" height="45" loading="lazy" />
            </LLink>
          </Reveal>
          <Reveal as="nav" className="footer-col" delay={80} aria-label={t.footer.about}>
            <h2 className="footer-col__title">{t.footer.about}</h2>
            <ul>
              {t.footer.aboutLinks.map((label, i) => (
                <li key={label}>
                  <LLink to={ABOUT_TO[i]}>{label}</LLink>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal as="nav" className="footer-col" delay={160} aria-label={t.footer.support}>
            <h2 className="footer-col__title">{t.footer.support}</h2>
            <ul>
              {t.footer.supportLinks.map((label, i) => (
                <li key={label}>
                  <LLink to={SUPPORT_TO[i]}>{label}</LLink>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="footer-news" delay={240}>
            <div className="footer-news__copy">
              <h2 className="footer-col__title">{t.footer.newsletter}</h2>
              <p>{t.footer.newsletterText}</p>
            </div>
            <Newsletter />
          </Reveal>
        </div>

        <div className="site-footer__bar">
          <p>
            {t.footer.copyright.replace("{year}", __BUILD_YEAR__)}
            <span className="site-footer__credit">
              {" | "}
              {t.footer.designedBy} <span translate="no">Seeam Ahmod</span>
            </span>
          </p>
          <ul className="payments" aria-label={t.footer.payments}>
            {PAYMENTS.map(([src, alt, w, h]) => (
              <li key={src}>
                <img src={`/images/${src}`} alt={alt} width={w} height={h} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="site-footer__wordmark" aria-hidden="true">
        <img src="/images/footer-wordmark.svg" alt="" width="1410" height="286" loading="lazy" />
      </div>
    </footer>
  );
}
