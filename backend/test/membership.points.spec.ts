import { Prisma } from '@prisma/client';
import { calculateEarnedPoints } from '../src/membership/points';

describe('calculateEarnedPoints', () => {
  it('awards only whole spend-threshold units using decimal-safe arithmetic', () => {
    expect(calculateEarnedPoints(new Prisma.Decimal('29.99'), new Prisma.Decimal('10'), 1)).toBe(2);
    expect(calculateEarnedPoints(new Prisma.Decimal('30.00'), new Prisma.Decimal('10'), 2)).toBe(6);
  });

  it('returns no points for invalid spend, non-positive thresholds, or negative point rates', () => {
    expect(calculateEarnedPoints(-1, 10, 1)).toBe(0);
    expect(calculateEarnedPoints(100, 0, 1)).toBe(0);
    expect(calculateEarnedPoints(100, 10, -1)).toBe(0);
  });
});
