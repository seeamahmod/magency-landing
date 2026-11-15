import { useEffect } from "react";
import { Routes, Route, Outlet, useLocation } from "react-router-dom";
import { LangProvider, splitLocale } from "./i18n/index.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Seo from "./components/Seo.jsx";
import {
  HomePage,
  ServicesPage,
  ProjectsPage,
  AboutPage,
  PricingPage,
  ContactPage,
  FaqPage,
  BlogIndexRedirect,
  BlogPostPage,
  PrivacyPage,
  TermsPage,
  NotFoundPage,
} from "./pages/index.jsx";

function Layout({ lang }) {
  const { pathname, hash } = useLocation();
  const { path } = splitLocale(pathname);

  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return (
    <LangProvider lang={lang}>
      <Seo lang={lang} path={path} />
      <a href="#main" className="skip-link">
        {lang === "en" ? "Skip to content" : "Saltar al contenido"}
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </LangProvider>
  );
}

const pageRoutes = (
  <>
    <Route index element={<HomePage />} />
    <Route path="services" element={<ServicesPage />} />
    <Route path="projects" element={<ProjectsPage />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="pricing" element={<PricingPage />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="faq" element={<FaqPage />} />
    <Route path="blog" element={<BlogIndexRedirect />} />
    <Route path="blog/:slug" element={<BlogPostPage />} />
    <Route path="privacy" element={<PrivacyPage />} />
    <Route path="terms" element={<TermsPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </>
);

export default function App() {
  return (
    <Routes>
      <Route path="/en" element={<Layout lang="en" />}>
        {pageRoutes}
      </Route>
      <Route path="/" element={<Layout lang="es" />}>
        {pageRoutes}
      </Route>
    </Routes>
  );
}
