import React, { useState } from 'react';
import { Alert, Button, CARD_PADDING, FormField, Input, cardClass } from '../components/ui';
import { translator, type LanguageCode, type Translate, type TranslationKey } from '../i18n';
import {
  EMPTY_REGISTRATION,
  buildRegistrationMailto,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationForm as RegistrationValues,
} from '../utils/registration';

export interface RegisterFormProps {
  language: LanguageCode;
  /** The configured `VITE_CONTACT_EMAIL`, passed in by the page; empty when none is set. */
  contactEmail: string;
}

/**
 * Workspace request: the one interactive island on the site.
 *
 * The site has no server, so the form does not create a workspace. A valid request opens
 * the visitor's email app with the details filled in, addressed to `contactEmail`. When
 * that address is not configured the form is shown but cannot be sent, and says so, rather
 * than appearing to succeed.
 */
export const RegisterForm = ({ language, contactEmail }: RegisterFormProps) => {
  const t = translator(language);
  const [form, setForm] = useState<RegistrationValues>(EMPTY_REGISTRATION);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [requested, setRequested] = useState(false);

  const set = <K extends keyof RegistrationValues>(key: K, value: RegistrationValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateRegistration(form);
    setErrors(found);
    if (Object.keys(found).length > 0 || contactEmail === '') return;

    window.location.href = buildRegistrationMailto(form, contactEmail, t);
    setRequested(true);
  };

  return (
    <>
      {contactEmail === '' && (
        <Alert className="mb-4" variant="info">
          {t('website.requestUnavailable')}
        </Alert>
      )}

      {requested && (
        <Alert className="mb-4" variant="success">
          {t('website.requestReady', { email: contactEmail })}
        </Alert>
      )}

      <div className={`${cardClass} ${CARD_PADDING.md}`}>
        {/* `noValidate`: the messages are ours, so they can be translated and tied to each field. */}
        <form className="space-y-5" noValidate onSubmit={submit}>
          <FormField label={t('website.companyName')} error={errorText(errors.companyName, t)} required>
            <Input
              name="companyName"
              autoComplete="organization"
              value={form.companyName}
              onChange={(event) => set('companyName', event.target.value)}
              required
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t('website.email')} error={errorText(errors.email, t)} required>
              <Input
                name="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={form.email}
                onChange={(event) => set('email', event.target.value)}
                required
              />
            </FormField>
            <FormField label={t('website.phone')}>
              <Input
                name="phone"
                type="tel"
                dir="ltr"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => set('phone', event.target.value)}
              />
            </FormField>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={contactEmail === ''}>
              {t('website.register')}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

/** The translated message for a failing field, or undefined when the field is valid. */
function errorText(key: TranslationKey | undefined, t: Translate): string | undefined {
  return key ? t(key) : undefined;
}
