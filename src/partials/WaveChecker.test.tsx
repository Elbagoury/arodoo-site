// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { WaveChecker } from './WaveChecker';

afterEach(cleanup);

async function check(revenue: string, language: 'en' | 'ar' = 'en') {
  render(<WaveChecker language={language} today="2026-10-20" />);
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox'), revenue);
  await user.click(screen.getByRole('button'));
}

describe('wave checker', () => {
  test('names the wave and says when its deadline has passed', async () => {
    await check('400000');
    expect(screen.getByText(/You are in Wave 24\..*has passed/)).toBeTruthy();
  });

  test('names an upcoming wave with its date', async () => {
    await check('200,000');
    expect(screen.getByText('You are in Wave 25. Integration date: 1 February 2027.')).toBeTruthy();
  });

  test('says when no wave has been announced, in Arabic too', async () => {
    await check('100000', 'ar');
    expect(screen.getByText('إيراداتك أقل من كل الحدود المعلنة، لذا لم تُعلن مجموعتك بعد.')).toBeTruthy();
  });

  test('asks for a number when the input is not one', async () => {
    await check('abc');
    expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
  });
});
