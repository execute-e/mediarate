// * access and refresh tokens are signed with different secrets,
// * so a refresh token can never pass as an access token (and vice versa)
export type JwtTokenKind = 'access' | 'refresh';

export const JWT_SECRET_ENV_KEYS = {
  access: 'JWT_ACCESS_SECRET',
  refresh: 'JWT_REFRESH_SECRET',
} as const satisfies Record<JwtTokenKind, string>;
