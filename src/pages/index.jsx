import { useParams } from "react-router-dom";
import { useLang } from "../i18n/index.jsx";
import { LLink, PillCta, Reveal, SectionHeading } from "../components/ui.jsx";
import { ArrowLeft, CircleCheck, Lightbulb, ChartBar, Globe } from "../components/icons/index.js";
import {
  Hero,
  Clients,
  About,
  Services,
  WhyUs,
  Team,
  Testimonials,
  Blogs,
  Faq,
  Pricing,
  Contact,
  CtaBand,
  Stats,
  BgMedia,
  PostCard,
  POSTS,
} from "../sections/index.jsx";

/** Shorter dark hero used by every inner page (same visual language as the home hero). */
function PageHero({ title, text, image = "/images/hero.webp", crumb }) {
  const { t } = useLang();
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <BgMedia image={image} className="hero__bg kenburns" priority />
      <div className="hero__shade" aria-hidden="true" />
      <div className="page-hero__content container">
        <nav aria-label="Breadcrumb" className="hero__tag anim-fade" style={{ "--d": "150ms" }}>
          <ol className="crumbs">
            <li>
              [ <LLink to="/">{t.pages.breadcrumbHome}</LLink>
            </li>
            <li aria-current="page">{crumb ?? title} ]</li>
          </ol>
        </nav>
        <h1 id="page-title" className="page-hero__title anim-up" style={{ "--d": "250ms" }}>
          {title}
        </h1>
        {text && (
          <p className="page-hero__text anim-up" style={{ "--d": "400ms" }}>
            {text}
          </p>
        )}
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <>
      <Hero />
      <Clients />
      <About />
      <Services />
      <WhyUs />
      <Team />
      <Testimonials />
      <Blogs />
      <Faq />
      <Pricing />
      <Contact />
    </>
  );
}

const MORE_ICONS = [Lightbulb, ChartBar, Globe];
const MORE_TONES = ["tone-green", "tone-pink", "tone-stone"];

export function ServicesPage() {
  const { t } = useLang();
  const p = t.pages.services;
  return (
    <>
      <PageHero title={p.title} text={p.text} image="/images/services.webp" />
      <Services />
      <section className="section" aria-labelledby="more-title">
        <div className="container">
          <SectionHeading label={p.moreLabel} title={<span id="more-title">{p.moreTitle}</span>} />
          <ul className="services__cards services__cards--more">
            {p.more.map((m, i) => {
              const Icon = MORE_ICONS[i];
              return (
                <Reveal as="li" key={m.title} className={`service-card ${MORE_TONES[i]}`} delay={i * 100}>
                  <span className="icon-tile">
                    <Icon width={32} height={32} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="card-title">{m.title}</h3>
                    <p className="body-80">{m.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>
      <WhyUs />
      <CtaBand />
      <Faq />
    </>
  );
}

export function ProjectsPage() {
  const { t } = useLang();
  const p = t.pages.projects;
  return (
    <>
      <PageHero title={p.title} text={p.text} image="/images/blog-2.webp" />
      <Clients />
      <Blogs />
      <Testimonials />
      <CtaBand />
    </>
  );
}

export function AboutPage() {
  const { t } = useLang();
  const p = t.pages.about;
  return (
    <>
      <PageHero title={p.title} text={p.text} image="/images/about-team.webp" />
      <About />
      <Stats />
      <Team />
      <WhyUs />
      <Clients />
      <CtaBand />
    </>
  );
}

export function PricingPage() {
  const { t } = useLang();
  const p = t.pages.pricing;
  return (
    <>
      <PageHero title={p.title} text={p.text} />
      <Pricing />
      <Testimonials />
      <Faq />
    </>
  );
}

export function ContactPage() {
  const { t } = useLang();
  const p = t.pages.contact;
  return (
    <>
      <PageHero title={p.title} text={p.text} image="/images/contact.webp" />
      <Contact heading={false} />
      <Faq />
    </>
  );
}

export function FaqPage() {
  const { t } = useLang();
  const p = t.pages.faq;
  return (
    <>
      <PageHero title={p.title} text={p.text} />
      <Faq />
      <CtaBand />
    </>
  );
}

export function BlogIndexPage() {
  const { t } = useLang();
  const p = t.pages.blog;
  return (
    <>
      <PageHero title={p.title} text={p.text} image="/images/blog-1.webp" />
      <section className="section" aria-label={p.title}>
        <div className="container">
          <ul className="blogs__grid">
            {POSTS.map((post, i) => (
              <PostCard key={post.slug} post={post} delay={i * 100} headingLevel={2} />
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

export function BlogPostPage() {
  const { slug } = useParams();
  const { t } = useLang();
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) return <NotFoundPage />;
  const p = t.posts[slug];
  const pb = t.pages.blog;
  return (
    <>
      <PageHero title={p.title} text={p.excerpt} image={post.img} crumb={pb.title} />
      <article className="section article">
        <div className="container article__grid">
          <div className="article__body">
            <Reveal as="p" className="article__meta">
              <span className="chip">{p.category}</span>
              <span>{p.date}</span>
            </Reveal>
            {p.body.map((para, i) => (
              <Reveal as="p" key={i} delay={i * 60}>
                {para}
              </Reveal>
            ))}
            <Reveal>
              <LLink to="/blog" className="text-link">
                <ArrowLeft width={18} height={18} strokeWidth={1.5} aria-hidden="true" />
                {pb.back}
              </LLink>
            </Reveal>
          </div>
          <Reveal as="aside" className={`article__results ${post.tone}`} variant="right" aria-labelledby="results-title">
            <h2 id="results-title" className="card-title">
              {pb.results}
            </h2>
            <ul>
              {p.results.map((r) => (
                <li key={r}>
                  <CircleCheck width={20} height={20} strokeWidth={1.5} aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
            <PillCta to="/contact">{t.hero.cta}</PillCta>
          </Reveal>
        </div>
      </article>
      <Blogs exclude={slug} title={pb.related} headingLabel={t.blogs.label} />
    </>
  );
}

function LegalPage({ k }) {
  const { t } = useLang();
  const p = t.pages[k];
  return (
    <>
      <PageHero title={p.title} text={p.text} />
      <section className="section legal">
        <div className="container legal__inner">
          <Reveal as="p" className="legal__updated">
            {p.updated}
          </Reveal>
          {p.sections.map((s, i) => (
            <Reveal key={s.h} className="legal__block" delay={i * 60}>
              <h2>{s.h}</h2>
              <p>{s.p}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

export const PrivacyPage = () => <LegalPage k="privacy" />;
export const TermsPage = () => <LegalPage k="terms" />;

export function NotFoundPage() {
  const { t } = useLang();
  const p = t.pages.notFound;
  return (
    <>
      <PageHero title="404" text={p.text} crumb={p.title} />
      <section className="section">
        <div className="container notfound">
          <PillCta to="/">{p.button}</PillCta>
        </div>
      </section>
    </>
  );
}
