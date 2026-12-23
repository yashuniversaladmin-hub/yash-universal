import { ForbiddenException } from '@nestjs/common';
import { Request } from 'express';

export function getAllowedOrigins(envKey: 'ADMIN_ORIGIN' | 'CUSTOMER_ORIGIN', fallback: string): string[] {
  return (process.env[envKey] ?? fallback)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

/**
 * Rejects cross-origin browser requests carrying an untrusted Origin header.
 * Requests without an Origin header (native mobile apps, server-to-server, CLI)
 * are allowed because browsers always attach Origin on cross-site mutations.
 */
export function assertAllowedOriginIfPresent(
  request: Request,
  envKey: 'ADMIN_ORIGIN' | 'CUSTOMER_ORIGIN',
  fallback: string,
  errorMessage: string,
): void {
  const origin = request.headers.origin;
  if (!origin) return;
  const allowed = getAllowedOrigins(envKey, fallback);
  if (!allowed.includes(origin)) {
    throw new ForbiddenException(errorMessage);
  }
}
