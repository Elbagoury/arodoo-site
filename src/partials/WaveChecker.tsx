import React, { useState } from 'react';
import { Button, CARD_PADDING, FormField, Input, cardClass } from '../components/ui';
import { translator, type LanguageCode } from '../i18n';
import { formatArticleDate } from '../utils/format';
import { findWave, hasPassed, type ZatcaWave } from '../utils/zatcaWaves';

export interface WaveCheckerProps {
  language: LanguageCode;
  /** Today's date (`YYYY-MM-DD`), so a past deadline reads as past. */
  today: string;
}

type Result = { kind: 'wave'; wave: ZatcaWave } | { kind: 'none' } | { kind: 'invalid' };

/**
 * The ZATCA wave checker: enter your VAT-taxable revenue and see which Phase 2 wave you are
 * in and its integration date. It runs entirely in the browser and sends nothing anywhere.
 * The page shows the full wave table as well, for visitors without JavaScript.
 */
export const WaveChecker = ({ language, today }: WaveCheckerProps) => {
  const t = translator(language);
  const [revenue, setRevenue] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Accept Arabic-Indic digits and thousands separators.
    const digits = revenue.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,،\s]/g, '');
    const value = Number(digits);
    if (digits === '' || !Number.isFinite(value) || value < 0) {
      setResult({ kind: 'invalid' });
      return;
    }
    const wave = findWave(value);
    setResult(wave ? { kind: 'wave', wave } : { kind: 'none' });
  };

  const message = (() => {
    if (!result) return '';
    if (result.kind === 'invalid') return t('wave.invalid');
    if (result.kind === 'none') return t('wave.notAnnounced');
    const { wave } = result;
    const name = wave.grouped ? t('wave.waves', { from: 1, to: 19 }) : t('wave.wave', { n: wave.wave });
    const date = formatArticleDate(wave.date, language);
    return hasPassed(wave, today) ? t('wave.passed', { wave: name, date }) : t('wave.result', { wave: name, date });
  })();

  return (
    <div className={`${cardClass} ${CARD_PADDING.md}`}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label={t('wave.revenueLabel')} hint={t('wave.revenueHint')} error={result?.kind === 'invalid' ? t('wave.invalid') : undefined}>
          <Input inputMode="numeric" dir="ltr" value={revenue} onChange={(event) => setRevenue(event.target.value)} />
        </FormField>
        <Button type="submit">{t('wave.check')}</Button>
      </form>
      <p aria-live="polite" className="mt-4 text-base font-semibold text-primary-text">
        {result && result.kind !== 'invalid' ? message : ''}
      </p>
    </div>
  );
};
