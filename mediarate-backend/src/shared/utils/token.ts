import { createHash, randomBytes } from 'crypto';

// * 256 random bits, safe to put in a url
export function generateToken() {
  return randomBytes(32).toString('base64url');
}

// * sha-256 is enough here: the tokens are random, not passwords, so there is nothing to brute-force
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
