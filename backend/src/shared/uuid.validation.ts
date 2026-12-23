import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { Matches } from 'class-validator';

/**
 * Matches any PostgreSQL UUID string, including deterministic `md5(...)::uuid`
 * identifiers created by seed migrations whose version/variant nibbles are not
 * restricted to RFC 4122 v1-v5.
 */
export const PG_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isPgUuid(value: unknown): value is string {
  return typeof value === 'string' && PG_UUID_PATTERN.test(value);
}

export function IsPgUuid() {
  return Matches(PG_UUID_PATTERN, {
    message: '$property must be a valid UUID',
  });
}

@Injectable()
export class PgUuidPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isPgUuid(value)) {
      throw new BadRequestException('Validation failed (uuid is expected).');
    }
    return value;
  }
}

@Injectable()
export class OptionalPgUuidPipe implements PipeTransform<string | undefined, string | undefined> {
  transform(value: string | undefined): string | undefined {
    if (value === undefined || value === '') return undefined;
    if (!isPgUuid(value)) {
      throw new BadRequestException('Validation failed (uuid is expected).');
    }
    return value;
  }
}
