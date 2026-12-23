import { BadRequestException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { isPgUuid, OptionalPgUuidPipe, PgUuidPipe } from '../src/shared/uuid.validation';
import { RedeemRewardDto, UpdateTierDto } from '../src/membership/dto/membership.dto';
import { UpdateCategoryDto } from '../src/categories/dto/update-category.dto';

function md5Uuid(input: string): string {
  const h = createHash('md5').update(input).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

describe('PostgreSQL UUID validation', () => {
  const pipe = new PgUuidPipe();
  const optionalPipe = new OptionalPgUuidPipe();

  it('accepts deterministic md5-seeded category, product, tier, and reward UUIDs', () => {
    const seededIds = [
      md5Uuid('category:dairy-eggs'),
      md5Uuid('category:electronics'),
      md5Uuid('product:YU-DRY-101'),
      md5Uuid('product:ALF-ELC-101'),
      md5Uuid('tier:SILVER'),
      md5Uuid('reward:PTS100-SAR5'),
      'a6a90401-3646-4f38-a153-d71d899529d8',
    ];

    for (const id of seededIds) {
      expect(isPgUuid(id)).toBe(true);
      expect(pipe.transform(id)).toBe(id);
      expect(optionalPipe.transform(id)).toBe(id);
    }
    expect(optionalPipe.transform(undefined)).toBeUndefined();
    expect(optionalPipe.transform('')).toBeUndefined();
  });

  it('rejects malformed UUIDs and injection-like strings', () => {
    const invalidIds = ['', 'not-a-uuid', 'YU-DRY-101', '58c154a9-ee84-b59c-5864-e5d799f90a5b; DROP TABLE products', '1234'];
    for (const id of invalidIds) {
      expect(isPgUuid(id)).toBe(false);
      expect(() => pipe.transform(id)).toThrow(BadRequestException);
    }
  });

  it('accepts seeded reward UUIDs in RedeemRewardDto and null validityDays in UpdateTierDto', async () => {
    const redeemDto = plainToInstance(RedeemRewardDto, {
      rewardId: md5Uuid('reward:PTS100-SAR5'),
      idempotencyKey: 'test-key-1234567890',
    });
    expect(await validate(redeemDto)).toHaveLength(0);

    const tierDto = plainToInstance(UpdateTierDto, { validityDays: null, minimumLifetimeSpend: 100.5 });
    expect(await validate(tierDto)).toHaveLength(0);

    const categoryDto = plainToInstance(UpdateCategoryDto, { parentId: null });
    expect(await validate(categoryDto)).toHaveLength(0);
  });
});
