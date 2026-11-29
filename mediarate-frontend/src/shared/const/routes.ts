export const ROUTES = {
  home: () => "/",

  // * api (relative to nextApi's "/api" base url)
  apiRegister: () => "/auth/register",
  apiLogin: () => "/auth/login",
  apiLogout: () => "/auth/logout",
  apiRefresh: () => "/auth/refresh",

  auth: () => "/auth",
  profile: (username: string) => `/user/${username}`,
  discover: () => "/discover",
  discoverByType: (type: string) => `/discover/${type}`,
  media: (id: string) => `/media/${id}`,
};
