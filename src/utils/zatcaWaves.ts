/**
 * ZATCA e-invoicing Phase 2 (integration) waves, as announced when the old site's page was
 * last reviewed. Update `LAST_REVIEWED` with the data; the page shows it.
 *
 * Waves 1–19 (thresholds from SAR 3bn down to SAR 1.75m) all had deadlines between January
 * 2023 and September 2025, so they are one row: anyone above SAR 1.5m is already due.
 */
export const LAST_REVIEWED = '2026-07-26';

export interface ZatcaWave {
  /** "1–19", "20", … */
  wave: string;
  /** The wave covers VAT-taxable revenue above this, in SAR. */
  thresholdSar: number;
  referenceYears: string;
  /** Integration date (`YYYY-MM-DD`); the first of the month for "from" dates. */
  date: string;
  /** True for the grouped waves 1–19, whose deadlines span a range. */
  grouped?: boolean;
}

/** Highest threshold first. */
export const ZATCA_WAVES: readonly ZatcaWave[] = [
  { wave: '1–19', thresholdSar: 1_750_000, referenceYears: '2021–2023', date: '2025-09-30', grouped: true },
  { wave: '20', thresholdSar: 1_500_000, referenceYears: '2022, 2023', date: '2025-10-31' },
  { wave: '21', thresholdSar: 1_250_000, referenceYears: '2022–2024', date: '2025-11-30' },
  { wave: '22', thresholdSar: 1_000_000, referenceYears: '2022–2024', date: '2025-12-31' },
  { wave: '23', thresholdSar: 750_000, referenceYears: '2022–2024', date: '2026-03-31' },
  { wave: '24', thresholdSar: 375_000, referenceYears: '2022–2024', date: '2026-06-30' },
  { wave: '25', thresholdSar: 187_500, referenceYears: '2022–2025', date: '2027-02-01' },
];

/**
 * The wave a business with `revenueSar` falls in: the first (highest) wave whose threshold it
 * exceeds, or `null` when it is at or below every announced threshold.
 */
export function findWave(revenueSar: number): ZatcaWave | null {
  if (!Number.isFinite(revenueSar)) return null;
  return ZATCA_WAVES.find((wave) => revenueSar > wave.thresholdSar) ?? null;
}

/** Whether the wave's integration date is before `today` (`YYYY-MM-DD`). */
export function hasPassed(wave: ZatcaWave, today: string): boolean {
  return wave.date < today;
}
