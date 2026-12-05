export const ROUTES = {
  home: () => "/",

  // * api (relative to nextApi's "/api" base url)
  apiLogin: () => "/auth/login",
  apiVerifyEmail: () => "/auth/verify-email",
  apiLogout: () => "/auth/logout",
  apiRefresh: () => "/auth/refresh",

  auth: () => "/auth",
  // * the link from the confirmation email, see the backend's EmailVerificationService
  verifyEmail: () => "/auth/verify",
  profile: (username: string) => `/user/${username}`,
  discover: () => "/discover",
  discoverByType: (type: string) => `/discover/${type}`,
  media: (id: string) => `/media/${id}`,
};
