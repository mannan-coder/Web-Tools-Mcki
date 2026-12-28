import { base64ToUtf8 } from './base64-text.ts';

export function inspectJwt(raw: string) {
  const parts = raw.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || parts.some(part => !/^[A-Za-z0-9_-]*$/.test(part) || part.length % 4 === 1)) throw new Error('Expected three Base64URL segments');
  const decode = (part: string): Record<string, unknown> => {
    const value: unknown = JSON.parse(base64ToUtf8(part.replace(/-/g, '+').replace(/_/g, '/')));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected JSON object');
    return value as Record<string, unknown>;
  };
  return { header: decode(parts[0]), payload: decode(parts[1]), signature: parts[2], verified: false as const };
}
export function numericDateStatus(value: unknown, now: number, claim: 'exp' | 'nbf' | 'iat') {
  if (typeof value !== 'number' || !Number.isFinite(value) || !Number.isFinite(new Date(value * 1000).getTime())) return 'invalid';
  if (claim === 'exp' && value <= now) return 'expired';
  if (claim === 'nbf' && value > now) return 'not-active';
  return 'informational';
}
