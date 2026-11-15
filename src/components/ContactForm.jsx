import { useRef, useState } from "react";
import { useLang } from "../i18n/index.jsx";
import { ArrowUpRight } from "./icons/index.js";
import { LIMITS, looksLikeBot, rateLimited, submitForm, validateContact } from "../lib/forms.js";

const FIELDS = [
  { name: "firstName", label: "firstName", ph: "firstNamePh", type: "text", auto: "given-name", max: LIMITS.name, required: true },
  { name: "lastName", label: "lastName", ph: "lastNamePh", type: "text", auto: "family-name", max: LIMITS.name, required: true },
  { name: "email", label: "emailField", ph: "emailPh", type: "email", auto: "email", max: LIMITS.email, required: true, mode: "email" },
  { name: "phone", label: "phoneField", ph: "phonePh", type: "tel", auto: "tel", max: LIMITS.phone, mode: "tel" },
];

export default function ContactForm() {
  const { t } = useLang();
  const c = t.contact;
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | ok | error | slow
  const renderedAt = useRef(Date.now());

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    if (looksLikeBot(raw.company_url, renderedAt.current)) {
      setStatus("ok"); // pretend success, drop silently
      return;
    }
    const { data, errors: errs } = validateContact(raw, c.errors);
    setErrors(errs);
    if (Object.keys(errs).length) {
      form.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    if (rateLimited("contact")) {
      setStatus("slow");
      return;
    }
    setStatus("sending");
    try {
      const result = await submitForm("contact", data);
      setStatus(result);
      if (result === "ok") form.reset();
    } catch {
      setStatus("error");
    }
  };

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      {FIELDS.map((f) => (
        <div className="field" key={f.name}>
          <label htmlFor={`cf-${f.name}`}>{c[f.label]}</label>
          <input
            id={`cf-${f.name}`}
            name={f.name}
            type={f.type}
            required={f.required}
            maxLength={f.max}
            autoComplete={f.auto}
            inputMode={f.mode}
            placeholder={c[f.ph]}
            aria-invalid={Boolean(errors[f.name])}
            aria-describedby={errors[f.name] ? `cf-${f.name}-err` : undefined}
            spellCheck={false}
          />
          {errors[f.name] && (
            <p className="field__error" id={`cf-${f.name}-err`}>
              {errors[f.name]}
            </p>
          )}
        </div>
      ))}
      <div className="field">
        <label htmlFor="cf-message">{c.message}</label>
        <textarea
          id="cf-message"
          name="message"
          maxLength={LIMITS.message}
          placeholder={c.messagePh}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
        />
        {errors.message && (
          <p className="field__error" id="cf-message-err">
            {errors.message}
          </p>
        )}
      </div>
      {/* Honeypot */}
      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />

      <button type="submit" className="submit-btn" disabled={status === "sending"}>
        <span>{status === "sending" ? c.sending : c.submit}</span>
        <ArrowUpRight width={18} height={18} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <p className={`form-status is-${status}`} role="status" aria-live="polite">
        {status === "ok" ? c.success : status === "error" ? c.error : status === "slow" ? c.tooFast : ""}
      </p>
    </form>
  );
}
