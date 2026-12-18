import { describe, expect, it } from 'vitest';
import { brl, formatDate, monthLabel } from '@/lib/format';

describe('format', () => {
  it('formats BRL currency', () => {
    expect(brl(1234.5)).toMatch(/R\$/);
    expect(brl(1234.5)).toContain('1.234,50');
  });

  it('formats a short date in pt-BR', () => {
    expect(formatDate('2026-03-09')).toMatch(/09/);
  });

  it('gives a short month label', () => {
    expect(monthLabel('2026-01').toLowerCase()).toContain('jan');
  });
});
