import { randomBytes } from 'node:crypto';

export function generateMembershipCredentials(tier: string) {
  const memberPart = randomBytes(10).toString('hex').toUpperCase();
  const serialPart = randomBytes(10).toString('hex').toUpperCase();
  const barcodePart = randomBytes(10).toString('hex').toUpperCase();
  return {
    membershipId: `YU-MEM-${memberPart}`,
    serialNumber: `YU-${tier}-${serialPart}`,
    barcodeNumber: `YU${barcodePart}`,
  };
}
