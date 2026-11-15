// Pure validation shared by the browser forms and the server API (no browser/Node-only APIs).

export const LIMITS = { name: 60, email: 254, phone: 25, message: 2000 };

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}' .-]{1,59}$/u;
// Pragmatic RFC-5322 subset: no spaces, one @, dotted domain with a 2+ letter TLD.
const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^\+?[0-9 ().-]{6,25}$/;

/** Trim, normalise Unicode, strip control/bidi characters and cap the length. */
export function clean(value, max) {
  return String(value ?? "")
    .normalize("NFKC")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .trim()
    .slice(0, max);
}

export const isEmail = (v) => typeof v === "string" && v.length <= LIMITS.email && EMAIL_RE.test(v);

const DEFAULT_ERRORS = {
  required: "required",
  name: "invalid_name",
  email: "invalid_email",
  phone: "invalid_phone",
  message: "message_too_long",
};

/** Returns cleaned data plus a field → message map (empty when valid). */
export function validateContact(raw, errors = DEFAULT_ERRORS) {
  const data = {
    firstName: clean(raw?.firstName, LIMITS.name),
    lastName: clean(raw?.lastName, LIMITS.name),
    email: clean(raw?.email, LIMITS.email).toLowerCase(),
    phone: clean(raw?.phone, LIMITS.phone),
    message: clean(raw?.message, LIMITS.message + 1),
  };
  const e = {};
  if (!data.firstName) e.firstName = errors.required;
  else if (!NAME_RE.test(data.firstName)) e.firstName = errors.name;
  if (!data.lastName) e.lastName = errors.required;
  else if (!NAME_RE.test(data.lastName)) e.lastName = errors.name;
  if (!data.email) e.email = errors.required;
  else if (!isEmail(data.email)) e.email = errors.email;
  if (data.phone && !PHONE_RE.test(data.phone)) e.phone = errors.phone;
  if (data.message.length > LIMITS.message) e.message = errors.message;
  return { data, errors: e };
}

export function validateNewsletter(raw) {
  const email = clean(raw?.email, LIMITS.email).toLowerCase();
  return { data: { email }, errors: isEmail(email) ? {} : { email: DEFAULT_ERRORS.email } };
}
