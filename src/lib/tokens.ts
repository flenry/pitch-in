import { createHash, randomBytes } from 'node:crypto';

/** A long random secret for a private link (organiser or personal). Only its hash is stored. */
export const newToken = () => randomBytes(32).toString('base64url');

/** A short public share key: 10 characters, no look-alike letters. */
export function newSlug(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = randomBytes(10);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
