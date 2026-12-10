import { toSearchParams } from "../lib/utils/url-utils";

export const BACKEND_ROUTES = {
  // * auth
  register: () => "auth/register",
  login: () => "auth/login",
  logout: () => "auth/logout",
  refresh: () => "auth/refresh",
  resendVerification: () => "auth/verify-email/resend",
  forgotPassword: () => "auth/password/forgot",

  // * user
  getMe: () => "user/profile",
  updateProfile: () => "user/profile",
  profile: (username: string) => `user/profile/${encodeURIComponent(username)}`,
  updateAvatar: () => "user/avatar",
  updateBanner: () => "user/banner",

  // * media
  searchMediaByTitle: (searchQuery: string) =>
    `media/search-by-title?${new URLSearchParams({ searchQuery })}`,
  mediaList: (query: Parameters<typeof toSearchParams>[0]) =>
    `media?${toSearchParams(query)}`,
  randomTopMedia: () => "media/random-top",
  mediaById: (id: string) => `media/${id}`,
  mediaExtras: (id: string) => `media/${id}/details`,
  searchMissingMedia: (query: { type: string; searchQuery: string }) =>
    `media/search-missing?${new URLSearchParams(query)}`,
  suggestMedia: () => "media/missing-media",

  // * review
  mediaReviews: (mediaId: string, query: Parameters<typeof toSearchParams>[0]) =>
    `media/${mediaId}/reviews?${toSearchParams(query)}`,
  myReview: (mediaId: string) => `media/${mediaId}/reviews/me`,
  review: (mediaId: string, reviewId: string) =>
    `media/${mediaId}/reviews/${reviewId}`,
  userReviews: (username: string, query: Parameters<typeof toSearchParams>[0]) =>
    `reviews/user/${encodeURIComponent(username)}?${toSearchParams(query)}`,
  latestReviews: (limit: number) => `reviews/latest?${toSearchParams({ limit })}`,

  // * media status
  myStatus: (mediaId: string) => `media/${mediaId}/status/me`,
  userStatuses: (username: string, query: Parameters<typeof toSearchParams>[0]) =>
    `statuses/user/${encodeURIComponent(username)}?${toSearchParams(query)}`,

  // * user lists
  publicLists: (query: Parameters<typeof toSearchParams>[0]) =>
    `lists?${toSearchParams(query)}`,
  myLists: (query: Parameters<typeof toSearchParams>[0]) =>
    `lists/me?${toSearchParams(query)}`,
  userLists: (username: string, query: Parameters<typeof toSearchParams>[0]) =>
    `lists/user/${encodeURIComponent(username)}?${toSearchParams(query)}`,
  createList: () => "lists",
  list: (id: string) => `lists/${encodeURIComponent(id)}`,
  listItems: (id: string, query: Parameters<typeof toSearchParams>[0]) =>
    `lists/${encodeURIComponent(id)}/items?${toSearchParams(query)}`,
  listItem: (id: string, mediaId: string) =>
    `lists/${encodeURIComponent(id)}/items/${encodeURIComponent(mediaId)}`,
};
