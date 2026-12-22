import { Prisma } from '@prisma/client';

export function calculateEarnedPoints(
  amountSar: Prisma.Decimal | number,
  spendAmount: Prisma.Decimal | number,
  pointsPerSpend: number,
): number {
  const amount = new Prisma.Decimal(amountSar);
  const threshold = new Prisma.Decimal(spendAmount);
  if (!amount.isFinite() || !threshold.isFinite() || amount.lessThan(0) || threshold.lessThanOrEqualTo(0)) return 0;
  const units = amount.dividedBy(threshold).floor().toNumber();
  return units * Math.max(0, Math.trunc(pointsPerSpend));
}
