import { useState, useId } from "react";
import { useLang } from "../i18n/index.jsx";
import { LLink, PillCta, Reveal, SectionHeading, CountUp } from "../components/ui.jsx";
import ContactForm from "../components/ContactForm.jsx";
import {
  ArrowUpRight,
  Newspaper,
  Magnifier,
  ChartBar,
  Globe,
  Tag,
  Database,
  Lightbulb,
  ChevronDown,
  CircleCheck,
  Envelope,
  Phone,
  Star,
} from "../components/icons/index.js";

const ICON = { width: 32, height: 32, strokeWidth: 1.5, "aria-hidden": true };

/** Splits a title into words so each can animate in with a stagger. */
function SplitWords({ text, base = 0, step = 70 }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className="word">
        <span style={{ "--d": `${base + i * step}ms` }}>{w}</span>
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
}

/** Focus point per photo, so heads and faces stay inside every frame. */
const FOCUS = {
  "page-about": "40% 0%",
  "page-contact": "33% 0%",
  "page-pricing": "50% 0%",
  "page-projects": "50% 0%",
  "page-services": "60% 0%",
  "post-pure-organic": "50% 0%",
  "post-techflow": "50% 0%",
  "cta-about": "50% 0%",
  services: "50% 15%",
  contact: "50% 17%",
  "contact-side": "50% 0%",
};
const focus = (src = "") => {
  const at = FOCUS[src.split("/").pop().replace(".webp", "")];
  return at ? { objectPosition: at } : undefined;
};

/** Background media: plays a muted, looping, inline video when `video` is given, otherwise an image. */
export function BgMedia({ image, video, alt = "", className = "", priority = false }) {
  return (
    <div className={`bg-media ${className}`} aria-hidden={alt ? undefined : "true"}>
      {video ? (
        <video src={video} poster={image} autoPlay muted loop playsInline preload="metadata" disablePictureInPicture />
      ) : (
        <img
          src={image}
          alt={alt}
          style={focus(image)}
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
        />
      )}
    </div>
  );
}

/* ───────────────────────────── Hero ───────────────────────────── */
export function Hero() {
  const { t } = useLang();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <BgMedia image="/images/hero.webp" className="hero__bg kenburns" priority />
      <div className="hero__shade" aria-hidden="true" />
      <div className="hero__content container">
        <div className="hero__left">
          <p className="hero__tag anim-fade" style={{ "--d": "200ms" }}>
            {t.hero.tagLeft}
          </p>
          <p className="hero__text anim-up" style={{ "--d": "650ms" }}>
            {t.hero.text}
          </p>
          <div className="anim-up" style={{ "--d": "800ms" }}>
            <PillCta to="/contact">{t.hero.cta}</PillCta>
          </div>
        </div>
        <div className="hero__right">
          <p className="hero__tag anim-fade" style={{ "--d": "300ms" }}>
            {t.hero.tagRight}
          </p>
          <h1 id="hero-title" className="hero__title">
            <SplitWords text={t.hero.title} base={250} />
          </h1>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── Clients ───────────────────────────── */
const CLIENTS = [
  ["client-1.webp", "Schlütersche"],
  ["client-2.webp", "Talentmagnet"],
  ["client-3.webp", "Google"],
  ["client-4.webp", "DHL"],
  ["client-5.webp", "Coca-Cola"],
  ["client-6.webp", "ERGO"],
];

export function Clients() {
  const { t } = useLang();
  const row = (hidden) =>
    CLIENTS.map(([src, name], i) => (
      <li className="client-card" key={`${hidden}-${src}`} aria-hidden={hidden || undefined} style={{ "--i": i }}>
        <img src={`/images/${src}`} alt={hidden ? "" : name} width="134" height="46" loading="lazy" />
      </li>
    ));
  return (
    <section className="clients section--tight" aria-labelledby="clients-title">
      <div className="container">
        <Reveal as="h2" id="clients-title" className="clients__title">
          {t.clients.title}
        </Reveal>
        <Reveal className="clients__viewport" delay={120}>
          <ul className="clients__track">
            {row(false)}
            {row(true)}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── About ───────────────────────────── */
export function About() {
  const { t } = useLang();
  const a = t.about;
  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__left">
          <Reveal as="p" className="eyebrow eyebrow--left">
            {a.label}
          </Reveal>
          <Reveal as="h2" id="about-title" className="about__title" delay={80}>
            <strong>{a.titleStrong}</strong>
            {a.titleRest}
          </Reveal>
          <Reveal delay={160}>
            <PillCta to="/contact" size="lg">
              {a.cta}
            </PillCta>
          </Reveal>
          <Reveal className="card card--green about__exp" delay={220}>
            <div>
              <h3 className="about__card-title">{a.expTitle}</h3>
              <p className="body-80">{a.expText}</p>
            </div>
            <ul className="chips">
              {a.tags.map((tag) => (
                <li key={tag} className="chip">
                  {tag}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <div className="about__right">
          <Reveal className="card card--pink about__loyalty" delay={120}>
            <h3 className="about__card-title">{a.loyaltyTitle}</h3>
            <div className="about__loyalty-body">
              <p className="stat-anton">
                <CountUp value={96} suffix="%" /> {a.loyaltyStat}
              </p>
              <p className="about__loyalty-text">{a.loyaltyText}</p>
            </div>
            <img className="about__shape" src="/images/about-shape.svg" alt="" width="133" height="133" loading="lazy" />
          </Reveal>
          <Reveal className="card about__years zoom-card" delay={200}>
            <img src="/images/about-team.webp" alt={a.imageAlt} loading="lazy" width="627" height="320" />
            <div className="about__years-copy">
              <h3 className="stat-anton">{a.yearsTitle}</h3>
              <p>{a.yearsText}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── Services ───────────────────────────── */
const SERVICE_STYLE = [
  { cls: "tone-rose", Icon: Newspaper },
  { cls: "tone-sand", Icon: Magnifier },
  { cls: "tone-peach", Icon: ChartBar },
];

export function Services({ showImage = true }) {
  const { t } = useLang();
  const s = t.services;
  return (
    <section className="services section" aria-labelledby="services-title">
      <div className="container">
        <SectionHeading label={s.label} title={<span id="services-title">{s.title}</span>} text={s.text} width={820} />
        <div className="services__body">
          <ul className="services__cards">
            {s.items.map((item, i) => {
              const { cls, Icon } = SERVICE_STYLE[i];
              return (
                <Reveal as="li" key={item.title} className={`service-card ${cls}`} delay={i * 100}>
                  <span className="icon-tile">
                    <Icon {...ICON} />
                  </span>
                  <div>
                    <h3 className="card-title">{item.title}</h3>
                    <p className="body-80">{item.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </ul>
          {showImage && (
            <Reveal className="services__media" variant="scale">
              <BgMedia image="/images/services.webp" alt={s.imageAlt} />
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── Why us ───────────────────────────── */
const WHY_STYLE = [
  { cls: "tone-green", Icon: Globe },
  { cls: "tone-stone", Icon: Tag },
  { cls: "tone-orange", Icon: Database },
  { cls: "tone-pink", Icon: Lightbulb },
];

export function WhyUs() {
  const { t } = useLang();
  const w = t.why;
  return (
    <section className="why section" aria-labelledby="why-title">
      <div className="container">
        <SectionHeading label={w.label} title={<span id="why-title">{w.title}</span>} text={w.text} width={696} />
        <ul className="why__grid">
          {w.items.map((item, i) => {
            const { cls, Icon } = WHY_STYLE[i];
            return (
              <Reveal as="li" key={item.title} className={`why-card ${cls}`} delay={i * 90}>
                <span className="icon-tile">
                  <Icon {...ICON} />
                </span>
                <div>
                  <h3 className="card-title card-title--tight">{item.title}</h3>
                  <p className="body-80">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────────── Team ───────────────────────────── */
// Portrait photos: keep faces in frame in both the narrow (181px) and expanded (501px) states.
const TEAM_IMG = [
  ["team-1.webp", "50% 5%"],
  ["team-2.webp", "50% 15%"],
  ["team-3.webp", "50% 20%"],
  ["team-4.webp", "50% 20%"],
  ["team-5.webp", "50% 25%"],
];

export function Team() {
  const { t } = useLang();
  const tm = t.team;
  const [active, setActive] = useState(0);
  return (
    <section className="team section" aria-labelledby="team-title">
      <div className="container">
        <SectionHeading label={tm.label} title={<span id="team-title">{tm.title}</span>} text={tm.text} width={502} />
        <Reveal as="ul" className="team__row" delay={100}>
          {tm.members.map((m, i) => (
            <li
              key={m.name}
              className={`team-card ${active === i ? "is-active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              tabIndex={0}
              aria-label={`${m.name}, ${m.role}`}
            >
              <img src={`/images/${TEAM_IMG[i][0]}`} alt="" loading="lazy" style={{ objectPosition: TEAM_IMG[i][1] }} />
              <div className="team-card__copy" aria-hidden={active !== i}>
                <h3>{m.name}</h3>
                <p>{m.role}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── Testimonials ───────────────────────────── */
export function Testimonials() {
  const { t } = useLang();
  const tt = t.testimonials;
  return (
    <section className="testimonials section" aria-labelledby="testimonials-title">
      <div className="container">
        <SectionHeading label={tt.label} title={<span id="testimonials-title">{tt.title}</span>} text={tt.text} width={580} />
        <ul className="testimonials__grid">
          {tt.items.map((item, i) => (
            <Reveal as="li" key={i} className="review-card" delay={(i % 3) * 100}>
              <figure>
                <div className="stars" role="img" aria-label={tt.rating}>
                  {Array.from({ length: 5 }, (_, s) => (
                    <Star key={s} width={16} height={16} aria-hidden="true" />
                  ))}
                </div>
                <blockquote>{item.quote}</blockquote>
                <figcaption className="review-card__author">
                  <img src={`/images/avatar-${i + 1}.webp`} alt="" width="52" height="52" loading="lazy" />
                  <span>
                    <cite>{item.name}</cite>
                    <time dateTime={item.iso}>{item.date}</time>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────────── Blogs ───────────────────────────── */
export const POSTS = [
  { slug: "techflow-app", img: "/images/blog-1.webp", pos: "50% 50%", tone: "tone-orange" },
  { slug: "pure-organic", img: "/images/blog-2.webp", pos: "15% 50%", tone: "tone-green" },
  { slug: "urban-wear", img: "/images/blog-3.webp", pos: "50% 50%", tone: "tone-pink" },
];

/** image: override the card photo (e.g. the projects page uses its own photos); null renders a text-only card. */
export function PostCard({ post, delay = 0, headingLevel = 3, image = post.img, pos = post.pos }) {
  const { t } = useLang();
  const p = t.posts[post.slug];
  const H = `h${headingLevel}`;
  return (
    <Reveal as="li" className={`blog-card ${post.tone} ${image ? "" : "blog-card--text"}`} delay={delay}>
      <LLink to={`/blog/${post.slug}`} className="blog-card__link">
        {image && (
          <div className="blog-card__media">
            <img src={image} alt="" loading="lazy" style={{ objectPosition: pos }} width="412" height="280" />
          </div>
        )}
        <div className="blog-card__body">
          <div>
            <H className="card-title card-title--tight">{p.title}</H>
            <p className="blog-card__excerpt">{p.excerpt}</p>
          </div>
          <span className="text-link">
            {t.blogs.readMore}
            <ArrowUpRight width={18} height={18} strokeWidth={1.5} aria-hidden="true" />
          </span>
        </div>
      </LLink>
    </Reveal>
  );
}

/** `exclude` hides one post; `textOnly` renders photo-free cards (used for "related" lists so no photo repeats). */
export function Blogs({ exclude, title, headingLabel, textOnly = false }) {
  const { t } = useLang();
  const b = t.blogs;
  const list = POSTS.filter((p) => p.slug !== exclude);
  return (
    <section className="blogs section" aria-labelledby="blogs-title">
      <div className="container">
        <SectionHeading
          label={headingLabel ?? b.label}
          title={<span id="blogs-title">{title ?? b.title}</span>}
          text={exclude ? undefined : b.text}
        />
        <ul className={`blogs__grid ${list.length < 3 ? "blogs__grid--two" : ""}`}>
          {list.map((post, i) => (
            <PostCard key={post.slug} post={post} delay={i * 100} image={textOnly ? null : undefined} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────────── FAQ ───────────────────────────── */
export function Faq() {
  const { t } = useLang();
  const f = t.faq;
  const [open, setOpen] = useState(0);
  const uid = useId();
  return (
    <section className="faq section" aria-labelledby="faq-title">
      <div className="container">
        <SectionHeading label={f.label} title={<span id="faq-title">{f.title}</span>} text={f.text} />
        <ul className="faq__list">
          {f.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal as="li" key={item.q} className={`faq-item ${isOpen ? "is-open" : ""}`} delay={i * 70}>
                <h3>
                  <button
                    type="button"
                    className="faq-item__q"
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-a${i}`}
                    id={`${uid}-q${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown width={24} height={24} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </h3>
                <div className="faq-item__a" id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`}>
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────────── Pricing ───────────────────────────── */
const PLAN_TONE = ["plan--green", "plan--pink", "plan--stone"];

export function Pricing() {
  const { t } = useLang();
  const p = t.pricing;
  return (
    <section className="pricing section" id="pricing" aria-labelledby="pricing-title">
      <div className="container">
        <SectionHeading label={p.label} title={<span id="pricing-title">{p.title}</span>} text={p.text} width={522} />
        <ul className="pricing__row">
          {p.plans.map((plan, i) => (
            <Reveal as="li" key={plan.name} className={`plan ${PLAN_TONE[i]}`} delay={i * 110}>
              <div className="plan__head">
                <h3>{plan.name}</h3>
                <p>{plan.desc}</p>
              </div>
              <div className="plan__panel">
                <div className="plan__price">
                  <p>{plan.price}</p>
                  <LLink to="/contact" className="plan__btn">
                    {plan.cta}
                  </LLink>
                </div>
                <ul className="plan__features">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <CircleCheck width={20} height={20} strokeWidth={1.5} aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────────── Contact ───────────────────────────── */
export function Contact({ heading = true, image = "/images/contact.webp" }) {
  const { t } = useLang();
  const c = t.contact;
  return (
    <section className="contact section" id="contact" aria-labelledby={heading ? "contact-title" : undefined} aria-label={heading ? undefined : t.pages.contact.title}>
      <div className="container">
        {heading && <SectionHeading label={c.label} title={<span id="contact-title">{c.title}</span>} text={c.text} width={632} />}
        <div className="contact__row">
          <Reveal className="contact__media zoom-card" variant="left">
            <img src={image} alt={c.imageAlt} style={focus(image)} loading="lazy" width="640" height="846" />
          </Reveal>
          <Reveal className="contact__panel" variant="right" delay={100}>
            <div className="contact__info">
              <a className="info-box" href={`mailto:${c.email}`}>
                <span className="info-box__icon tone-peach-solid">
                  <Envelope width={24} height={24} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="info-box__text">
                  <span className="info-box__label">{c.emailLabel}</span>
                  {/* Break after "@" when the box is narrow, never mid-word. */}
                  <span>
                    {c.email.split("@")[0]}@<wbr />
                    {c.email.split("@")[1]}
                  </span>
                </span>
              </a>
              <a className="info-box" href="tel:+18009876543">
                <span className="info-box__icon tone-yellow-solid">
                  <Phone width={24} height={24} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="info-box__text">
                  <span className="info-box__label">{c.phoneLabel}</span>
                  <span>{c.phone}</span>
                </span>
              </a>
            </div>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── CTA band (inner pages) ───────────────────────────── */
/** Call-to-action band. Pass a unique `image`, or omit it for the photo-free gradient variant. */
export function CtaBand({ image }) {
  const { t } = useLang();
  return (
    <section className="section cta-band-wrap" aria-labelledby="cta-title">
      <div className="container">
        <Reveal className={`cta-band ${image ? "" : "cta-band--plain"}`} variant="scale">
          {image && <BgMedia image={image} className="cta-band__bg" />}
          <div className="cta-band__shade" aria-hidden="true" />
          <div className="cta-band__content">
            <p className="hero__tag">{t.cta.tag}</p>
            <h2 id="cta-title" className="cta-band__title">
              {t.cta.title}
            </h2>
            <p className="cta-band__text">{t.cta.text}</p>
            <PillCta to="/contact">{t.cta.button}</PillCta>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── Stats (about page) ───────────────────────────── */
export function Stats() {
  const { t } = useLang();
  const tones = ["tone-green", "tone-pink", "tone-sand", "tone-peach"];
  return (
    <section className="section section--tight" aria-label="Stats">
      <div className="container">
        <ul className="stats">
          {t.pages.about.stats.map((s, i) => (
            <Reveal as="li" key={s.label} className={`stat ${tones[i]}`} delay={i * 90}>
              <p className="stat__value">
                <CountUp value={s.value} suffix={s.suffix} />
              </p>
              <p className="stat__label">{s.label}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
