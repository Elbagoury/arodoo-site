import { describe, expect, test } from 'vitest';
import type { TranslationKey } from '../i18n';
import {
  EMPTY_REGISTRATION,
  buildRegistrationMailto,
  validateRegistration,
  type RegistrationForm,
} from './registration';

const valid: RegistrationForm = { companyName: 'Thimar', email: 'owner@thimar.test', phone: '' };

/** A translator that returns the key and its parameters, so assertions name the key used. */
const keyOnly = (key: TranslationKey, params?: Record<string, string | number>) =>
  params ? `${key}${JSON.stringify(params)}` : key;

describe('validateRegistration', () => {
  test('a complete request has no errors', () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  test('an empty form requires the company name and the email', () => {
    expect(validateRegistration(EMPTY_REGISTRATION)).toEqual({
      companyName: 'website.fieldRequired',
      email: 'website.fieldRequired',
    });
  });

  test('whitespace alone does not count as a value', () => {
    expect(validateRegistration({ ...valid, companyName: '   ' })).toEqual({
      companyName: 'website.fieldRequired',
    });
  });

  test('an email without a domain is rejected', () => {
    expect(validateRegistration({ ...valid, email: 'owner@thimar' })).toEqual({
      email: 'website.invalidEmail',
    });
  });

  test('the phone number is optional', () => {
    expect(validateRegistration({ ...valid, phone: '' })).toEqual({});
  });
});

describe('buildRegistrationMailto', () => {
  test('addresses the configured mailbox with the company in the subject', () => {
    const link = buildRegistrationMailto(valid, 'sales@example.test', keyOnly);

    expect(link.startsWith('mailto:sales@example.test?')).toBe(true);
    expect(link).toContain(`subject=${encodeURIComponent('website.requestSubject{"company":"Thimar"}')}`);
  });

  test('the body lists each filled field and leaves out an empty phone', () => {
    const link = buildRegistrationMailto(valid, 'sales@example.test', keyOnly);
    const body = decodeURIComponent(link.split('&body=')[1]);

    expect(body).toBe('website.companyName: Thimar\nwebsite.email: owner@thimar.test');
  });

  test('a phone number is included when given', () => {
    const link = buildRegistrationMailto({ ...valid, phone: '0500000000' }, 'sales@example.test', keyOnly);

    expect(decodeURIComponent(link)).toContain('website.phone: 0500000000');
  });
});
