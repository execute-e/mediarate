import { createHash, randomBytes } from 'node:crypto';

// * 256 random bits, safe to put in a url
export function generateToken() {
  return randomBytes(32).toString('base64url');
}

// * sha-256 is enough here: the token is random, not a password, so there is nothing to brute-force
export function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
