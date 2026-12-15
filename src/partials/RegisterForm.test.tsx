// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RegisterForm } from './RegisterForm';

afterEach(cleanup);

// The contact address is a build-time value the page passes in. Most tests run without one.
const renderForm = (contactEmail = '', language: 'en' | 'ar' = 'en') =>
  render(<RegisterForm language={language} contactEmail={contactEmail} />);

describe('RegisterForm', () => {
  test('without a configured contact address the request cannot be sent and says why', () => {
    renderForm();

    expect(screen.getByText('Online sign-up is not connected yet. Please contact us directly.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send request' })).toBeDisabled();
  });

  test('submitting an empty form reports each required field next to its input', async () => {
    const user = userEvent.setup();
    renderForm();

    // The button is disabled without a contact address, so the form is submitted directly.
    const form = screen.getByRole('button', { name: 'Send request' }).closest('form')!;
    await user.type(screen.getByLabelText(/Company name/), ' ');
    form.requestSubmit();

    await waitFor(() => expect(screen.getAllByText('This field is required.')).toHaveLength(2));
    expect(screen.getByLabelText(/Company name/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/Email/)).toHaveAttribute('aria-invalid', 'true');
  });

  test('a malformed email is reported as invalid', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/Email/), 'owner@thimar');
    screen.getByRole('button', { name: 'Send request' }).closest('form')!.requestSubmit();

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
  });

  test('with a contact address the form can be sent, and no success is shown before it is', () => {
    renderForm('sales@arodoo.test');

    expect(screen.getByRole('button', { name: 'Send request' })).toBeEnabled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('the form speaks the page language', () => {
    renderForm('', 'ar');

    expect(screen.getByRole('button', { name: 'إرسال الطلب' })).toBeInTheDocument();
  });

  test('the form makes no network request', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    try {
      renderForm('sales@arodoo.test');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
