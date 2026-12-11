import { nestApi } from "@/src/shared/api/instances/nest-api";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { REVIEWS_PAGE_SIZE } from "../const/review-const";
import {
  MyReview,
  Review,
  ReviewList,
  ReviewWithMedia,
  ReviewWithMediaList,
  UpsertReviewBody,
} from "../model/types";

export const ReviewApi = {
  baseKey: "review",
  // * everything about one media's reviews lives under [review, mediaId]
  mediaKey: (mediaId: string) => [ReviewApi.baseKey, mediaId] as const,
  listInfiniteQueryOptions: (mediaId: string) =>
    infiniteQueryOptions({
      queryKey: [...ReviewApi.mediaKey(mediaId), "list"],
      queryFn: ({ pageParam }) => getMediaReviews(mediaId, pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
  userReviewsInfiniteQueryOptions: (username: string) =>
    infiniteQueryOptions({
      queryKey: [ReviewApi.baseKey, "user", username],
      queryFn: ({ pageParam }) => getUserReviews(username, pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
  favoritesInfiniteQueryOptions: (userId: string) =>
    infiniteQueryOptions({
      queryKey: [ReviewApi.baseKey, "favorites", userId],
      queryFn: ({ pageParam }) =>
        nestApi.get<ReviewWithMediaList>(
          BACKEND_ROUTES.favoriteReviews({
            page: pageParam,
            limit: REVIEWS_PAGE_SIZE,
          }),
        ),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
  latestQueryOptions: (limit: number) =>
    queryOptions({
      queryKey: [ReviewApi.baseKey, "latest", limit],
      queryFn: () => getLatestReviews(limit),
    }),
  myReviewQueryOptions: (mediaId: string) =>
    queryOptions({
      queryKey: [...ReviewApi.mediaKey(mediaId), "me"],
      queryFn: () => getMyReview(mediaId),
    }),
};

export async function getMediaReviews(mediaId: string, page: number) {
  return nestApi.get<ReviewList>(
    BACKEND_ROUTES.mediaReviews(mediaId, { page, limit: REVIEWS_PAGE_SIZE }),
  );
}

export async function getMyReview(mediaId: string) {
  return nestApi.get<MyReview>(BACKEND_ROUTES.myReview(mediaId));
}

export async function upsertMyReview(mediaId: string, body: UpsertReviewBody) {
  return nestApi.put<Review>(BACKEND_ROUTES.myReview(mediaId), { json: body });
}

export async function deleteMyReview(mediaId: string) {
  return nestApi.delete<void>(BACKEND_ROUTES.myReview(mediaId));
}

// * admins only: removes anyone's review
export async function deleteReview(mediaId: string, reviewId: string) {
  return nestApi.delete<void>(BACKEND_ROUTES.review(mediaId, reviewId));
}

export async function getLatestReviews(limit: number) {
  return nestApi.get<ReviewWithMedia[]>(BACKEND_ROUTES.latestReviews(limit));
}

export async function getUserReviews(username: string, page: number) {
  return nestApi.get<ReviewWithMediaList>(
    BACKEND_ROUTES.userReviews(username, { page, limit: REVIEWS_PAGE_SIZE }),
  );
}
