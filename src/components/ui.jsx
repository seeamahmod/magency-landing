import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang, localePath } from "../i18n/index.jsx";
import { ArrowUpRight } from "./icons/index.js";

/** Router link that keeps the current language prefix. */
export function LLink({ to, ...props }) {
  const { lang } = useLang();
  return <Link to={localePath(lang, to)} {...props} />;
}

/** Yellow "pill + circle arrow" CTA from the design. size: "md" (48px) | "lg" (56px). */
export function PillCta({ to, children, size = "md", className = "" }) {
  return (
    <LLink to={to} className={`pill-cta pill-cta--${size} ${className}`}>
      <span className="pill-cta__label">{children}</span>
      <span className="pill-cta__circle" aria-hidden="true">
        <ArrowUpRight width={size === "lg" ? 20 : 16} height={size === "lg" ? 20 : 16} strokeWidth={1.75} />
      </span>
    </LLink>
  );
}

/** Centered section heading: [ label ] / Anton title / supporting text. */
export function SectionHeading({ label, title, text, width, as: Tag = "h2", className = "" }) {
  return (
    <div className={`section-heading ${className}`}>
      <Reveal as="p" className="eyebrow">
        {label}
      </Reveal>
      <Reveal as={Tag} className="display-title" delay={80} style={width ? { maxWidth: width } : undefined}>
        {title}
      </Reveal>
      {text && (
        <Reveal as="p" className="lead" delay={160}>
          {text}
        </Reveal>
      )}
    </div>
  );
}

let sharedObserver;
const callbacks = new WeakMap();
function observe(el, cb) {
  if (typeof IntersectionObserver === "undefined") {
    cb();
    return () => {};
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            callbacks.get(e.target)?.();
            sharedObserver.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
  }
  callbacks.set(el, cb);
  sharedObserver.observe(el);
  return () => sharedObserver.unobserve(el);
}

/** Fades/slides children in when scrolled into view. Content stays visible without JS. */
export function Reveal({ as: Tag = "div", delay = 0, variant = "up", className = "", style, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => (ref.current ? observe(ref.current, () => setShown(true)) : undefined), []);
  return (
    <Tag
      ref={ref}
      className={`reveal reveal--${variant} ${shown ? "is-in" : ""} ${className}`}
      style={delay ? { ...style, "--reveal-delay": `${delay}ms` } : style}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Animated number that counts up once visible. */
export function CountUp({ value, suffix = "", duration = 1600 }) {
  const ref = useRef(null);
  const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    setN(0);
    let raf;
    const stop = observe(el, () => {
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    return () => {
      stop();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}
