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

  // * follows
  follow: (username: string) =>
    `user/profile/${encodeURIComponent(username)}/follow`,
  follows: (
    username: string,
    kind: "followers" | "following",
    query: Parameters<typeof toSearchParams>[0],
  ) =>
    `user/profile/${encodeURIComponent(username)}/${kind}?${toSearchParams(query)}`,

  // * reactions: likes and favorites
  reviewReaction: (reviewId: string, reaction: "like" | "favorite") =>
    `reviews/${encodeURIComponent(reviewId)}/${reaction}`,
  listReaction: (listId: string, reaction: "like" | "favorite") =>
    `lists/${encodeURIComponent(listId)}/${reaction}`,
  favoriteReviews: (query: Parameters<typeof toSearchParams>[0]) =>
    `reviews/favorites?${toSearchParams(query)}`,
  favoriteLists: (query: Parameters<typeof toSearchParams>[0]) =>
    `lists/favorites?${toSearchParams(query)}`,

  // * moderation
  createReport: () => "reports",
  createAppeal: () => "appeals",
  createBanAppeal: () => "appeals/ban",

  // * notifications
  notifications: (query: Parameters<typeof toSearchParams>[0]) =>
    `notifications?${toSearchParams(query)}`,
  unreadNotificationsCount: () => "notifications/unread-count",
  readNotification: (id: string) =>
    `notifications/${encodeURIComponent(id)}/read`,
  readAllNotifications: () => "notifications/read-all",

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

  // * admin
  adminReports: (query: Parameters<typeof toSearchParams>[0]) =>
    `admin/reports?${toSearchParams(query)}`,
  adminTargets: (type: string, query: Parameters<typeof toSearchParams>[0]) =>
    `admin/targets/${type}?${toSearchParams(query)}`,
  adminTarget: (type: string, id: string) =>
    `admin/targets/${type}/${encodeURIComponent(id)}`,
  adminTargetReports: (
    type: string,
    id: string,
    query: Parameters<typeof toSearchParams>[0],
  ) =>
    `admin/targets/${type}/${encodeURIComponent(id)}/reports?${toSearchParams(query)}`,
  adminRejectAllReports: (type: string, id: string) =>
    `admin/targets/${type}/${encodeURIComponent(id)}/reject-all`,
  adminResolveReport: (id: string, action: "accept" | "reject") =>
    `admin/reports/${encodeURIComponent(id)}/${action}`,
  adminAppeals: (query: Parameters<typeof toSearchParams>[0]) =>
    `admin/appeals?${toSearchParams(query)}`,
  adminResolveAppeal: (id: string, action: "approve" | "reject") =>
    `admin/appeals/${encodeURIComponent(id)}/${action}`,
};
