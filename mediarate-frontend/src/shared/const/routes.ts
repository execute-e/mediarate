export const ROUTES = {
  home: () => "/",

  // * api (relative to nextApi's "/api" base url)
  apiLogin: () => "/auth/login",
  apiVerifyEmail: () => "/auth/verify-email",
  apiResetPassword: () => "/auth/reset-password",
  apiLogout: () => "/auth/logout",
  apiRefresh: () => "/auth/refresh",

  auth: () => "/auth",
  // * where a user who got banned while logged in lands
  authBlocked: () => "/auth?blocked=1",
  // * the link from the confirmation email, see the backend's EmailVerificationService
  verifyEmail: () => "/auth/verify",
  forgotPassword: () => "/auth/forgot-password",
  // * the link from the password reset email, see the backend's PasswordResetService
  resetPassword: () => "/auth/reset-password",
  profile: (username: string) => `/user/${username}`,
  discover: () => "/discover",
  discoverByType: (type: string) => `/discover/${type}`,
  media: (id: string) => `/media/${id}`,
  lists: () => "/lists",
  list: (id: string) => `/lists/${id}`,
  docsRules: () => "/docs/rules",
  admin: () => "/admin",
  adminReports: () => "/admin/reports",
  adminSection: (section: string) => `/admin/reports/${section}`,
  adminTarget: (section: string, id: string) =>
    `/admin/reports/${section}/${encodeURIComponent(id)}`,
  adminAppeals: () => "/admin/appeals",
};
