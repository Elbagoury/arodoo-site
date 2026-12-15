import type { TranslationKey, Translate } from '../i18n';

/**
 * The registration request, as the visitor fills it in.
 *
 * It is a request for a workspace, not a workspace: nothing is created here. The site has
 * no backend, so the request leaves the browser as an email (see `buildRegistrationMailto`).
 */
export interface RegistrationForm {
  companyName: string;
  email: string;
  phone: string;
}

export const EMPTY_REGISTRATION: RegistrationForm = { companyName: '', email: '', phone: '' };

/** The fields that can fail validation, each mapped to a translation key for its message. */
export type RegistrationErrors = Partial<Record<'companyName' | 'email', TranslationKey>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Checks the form and returns the message key for each failing field.
 *
 * Keys rather than text, so the page translates them in the language it is showing.
 */
export function validateRegistration(form: RegistrationForm): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (form.companyName.trim() === '') errors.companyName = 'website.fieldRequired';

  const email = form.email.trim();
  if (email === '') errors.email = 'website.fieldRequired';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'website.invalidEmail';

  return errors;
}

/**
 * The `mailto:` link that carries a valid request to the configured address.
 *
 * The subject and body are written in the visitor's language, so the email reads the same
 * as the form did.
 */
export function buildRegistrationMailto(form: RegistrationForm, to: string, t: Translate): string {
  const company = form.companyName.trim();
  const phone = form.phone.trim();
  const subject = t('website.requestSubject', { company });
  const body = [
    `${t('website.companyName')}: ${company}`,
    `${t('website.email')}: ${form.email.trim()}`,
    phone === '' ? null : `${t('website.phone')}: ${phone}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
