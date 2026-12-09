import { describe, expect, it } from 'vitest';
import { formatPeriod } from '../src/lib/dates';

describe('formatPeriod', () => {
  it('formats es range', () => {
    expect(formatPeriod('2026-07', '2026-09', 'es')).toBe('jul 2026 — sep 2026');
  });
  it('formats en range', () => {
    expect(formatPeriod('2026-07', '2026-09', 'en')).toBe('Jul 2026 — Sep 2026');
  });
  it('open-ended', () => {
    expect(formatPeriod('2026-07', undefined, 'es')).toBe('jul 2026 — Actualidad');
    expect(formatPeriod('2026-07', undefined, 'en')).toBe('Jul 2026 — Present');
    expect(formatPeriod('2026-07', undefined, 'en').endsWith('Present')).toBe(true);
  });
  it('covers all months', () => {
    expect(formatPeriod('2026-01', '2026-12', 'es')).toBe('ene 2026 — dic 2026');
    expect(formatPeriod('2026-04', '2026-08', 'es')).toBe('abr 2026 — ago 2026');
    expect(formatPeriod('2026-04', '2026-08', 'en')).toBe('Apr 2026 — Aug 2026');
  });
  it('renders a single date when start and end are the same month', () => {
    expect(formatPeriod('2026-10', '2026-10', 'es')).toBe('oct 2026');
    expect(formatPeriod('2026-10', '2026-10', 'en')).toBe('Oct 2026');
  });
});
