import crypto from 'crypto';

/**
 * Constant-time string comparison that safely returns false on length mismatch
 * instead of throwing RangeError from crypto.timingSafeEqual.
 */
export function safeTimingEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
