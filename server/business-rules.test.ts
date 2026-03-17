import { describe, it, expect } from 'vitest';

function isWithinChemistryRange(value: number, min: number | null, max: number | null): boolean {
  if (min !== null && value < min) return false;
  if (max !== null && value > max) return false;
  return true;
}

function calcMaterialCost(weightKg: number, pricePerKg: number): number {
  return weightKg * pricePerKg;
}

function calcTotalCost(materialCost: number, manufacturingCost: number, overhead: number): number {
  return materialCost + manufacturingCost + overhead;
}

const GRN_VALID_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ['QC_PENDING', 'CANCELLED'],
  QC_PENDING: ['QC_COMPLETE', 'DRAFT', 'CANCELLED'],
  QC_COMPLETE: ['POSTED', 'CANCELLED'],
  POSTED: [],
  CANCELLED: [],
};

function isValidGrnTransition(from: string, to: string): boolean {
  return GRN_VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

describe('Bar marking status default', () => {
  it('defaults barMarkingStatus to PENDING when not set', () => {
    const row = { barMarkingStatus: undefined };
    const status = row.barMarkingStatus ?? 'PENDING';
    expect(status).toBe('PENDING');
  });

  it('preserves DONE status when already set', () => {
    const row = { barMarkingStatus: 'DONE' };
    const status = row.barMarkingStatus ?? 'PENDING';
    expect(status).toBe('DONE');
  });
});

describe('Chemistry range validation', () => {
  it('passes when value is within [min, max]', () => {
    expect(isWithinChemistryRange(0.25, 0.20, 0.30)).toBe(true);
  });

  it('passes when value equals min', () => {
    expect(isWithinChemistryRange(0.20, 0.20, 0.30)).toBe(true);
  });

  it('passes when value equals max', () => {
    expect(isWithinChemistryRange(0.30, 0.20, 0.30)).toBe(true);
  });

  it('fails when value is below min', () => {
    expect(isWithinChemistryRange(0.15, 0.20, 0.30)).toBe(false);
  });

  it('fails when value exceeds max', () => {
    expect(isWithinChemistryRange(0.35, 0.20, 0.30)).toBe(false);
  });

  it('passes with null min (max-only element like Phosphorus)', () => {
    expect(isWithinChemistryRange(0.025, null, 0.035)).toBe(true);
  });

  it('fails when value exceeds max-only limit', () => {
    expect(isWithinChemistryRange(0.040, null, 0.035)).toBe(false);
  });

  it('passes with null max (min-only constraint)', () => {
    expect(isWithinChemistryRange(0.5, 0.3, null)).toBe(true);
  });
});

describe('Cost formula', () => {
  it('calculates materialCost = weight × pricePerKg', () => {
    expect(calcMaterialCost(10, 85)).toBeCloseTo(850);
  });

  it('calculates totalCost = materialCost + manufacturingCost + overhead', () => {
    const materialCost = calcMaterialCost(10, 85);
    expect(calcTotalCost(materialCost, 200, 50)).toBeCloseTo(1100);
  });

  it('handles zero weight', () => {
    expect(calcMaterialCost(0, 85)).toBe(0);
  });

  it('handles fractional weights accurately', () => {
    expect(calcMaterialCost(2.5, 100)).toBeCloseTo(250);
  });
});

describe('GRN status transitions', () => {
  it('allows DRAFT → QC_PENDING', () => {
    expect(isValidGrnTransition('DRAFT', 'QC_PENDING')).toBe(true);
  });

  it('allows DRAFT → CANCELLED', () => {
    expect(isValidGrnTransition('DRAFT', 'CANCELLED')).toBe(true);
  });

  it('allows QC_PENDING → QC_COMPLETE', () => {
    expect(isValidGrnTransition('QC_PENDING', 'QC_COMPLETE')).toBe(true);
  });

  it('allows QC_COMPLETE → POSTED', () => {
    expect(isValidGrnTransition('QC_COMPLETE', 'POSTED')).toBe(true);
  });

  it('blocks POSTED → DRAFT (immutable once posted)', () => {
    expect(isValidGrnTransition('POSTED', 'DRAFT')).toBe(false);
  });

  it('blocks POSTED → CANCELLED (immutable once posted)', () => {
    expect(isValidGrnTransition('POSTED', 'CANCELLED')).toBe(false);
  });

  it('blocks CANCELLED → DRAFT (no un-cancel)', () => {
    expect(isValidGrnTransition('CANCELLED', 'DRAFT')).toBe(false);
  });

  it('blocks DRAFT → POSTED (must go through QC)', () => {
    expect(isValidGrnTransition('DRAFT', 'POSTED')).toBe(false);
  });
});
