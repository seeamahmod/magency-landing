import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles/fonts.css";
import "./styles/global.css";
import "./styles/sections.css";

// Enables scroll-reveal styles only when JS runs (content stays visible without it).
document.documentElement.classList.add("js");

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const root = document.getElementById("root");
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
