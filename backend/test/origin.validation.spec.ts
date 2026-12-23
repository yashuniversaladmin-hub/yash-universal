import { ForbiddenException } from '@nestjs/common';
import { Request } from 'express';
import { assertAllowedOriginIfPresent } from '../src/shared/origin.validation';

describe('assertAllowedOriginIfPresent', () => {
  const original = process.env.CUSTOMER_ORIGIN;
  beforeEach(() => {
    process.env.CUSTOMER_ORIGIN = 'http://localhost:3001, http://localhost:3101';
  });
  afterAll(() => {
    process.env.CUSTOMER_ORIGIN = original;
  });

  it('allows requests without an Origin header and configured origins', () => {
    expect(() => assertAllowedOriginIfPresent(
      { headers: {} } as Request,
      'CUSTOMER_ORIGIN',
      'http://localhost:3001',
      'Blocked',
    )).not.toThrow();

    expect(() => assertAllowedOriginIfPresent(
      { headers: { origin: 'http://localhost:3101' } } as Request,
      'CUSTOMER_ORIGIN',
      'http://localhost:3001',
      'Blocked',
    )).not.toThrow();
  });

  it('rejects untrusted cross-origin browser requests', () => {
    expect(() => assertAllowedOriginIfPresent(
      { headers: { origin: 'https://evil.example' } } as Request,
      'CUSTOMER_ORIGIN',
      'http://localhost:3001',
      'Blocked',
    )).toThrow(ForbiddenException);
  });
});
