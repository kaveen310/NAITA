import crypto from 'node:crypto';

export function generateApplicationReference(year = new Date().getFullYear()): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `NAITA-${year}-${suffix}`;
}

export function generateTrackingSecret(): string {
  return crypto.randomBytes(16).toString('hex');
}
