export const ACCESS_TOKEN_EXPIRES_AT = 15 * 60 * 1000;
export const REFRESH_TOKEN_EXPIRES_AT = 30 * 24 * 60 * 60 * 1000;

// * a just-rotated refresh token still works for a few seconds, so parallel
// * requests (page + prefetches, several tabs) that all carry the old token
// * each get a new pair instead of a 401 that would log the user out
export const REFRESH_TOKEN_REUSE_GRACE_MS = 10 * 1000;
