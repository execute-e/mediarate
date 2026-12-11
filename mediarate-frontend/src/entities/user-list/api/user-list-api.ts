import { nestApi } from "@/src/shared/api/instances/nest-api";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
} from "@tanstack/react-query";
import {
  LIST_ITEMS_PAGE_SIZE,
  LISTS_PAGE_SIZE,
} from "../const/user-list-const";
import {
  MyUserLists,
  SaveUserListBody,
  UserList,
  UserListItemPage,
  UserListPage,
} from "../model/types";

export const UserListApi = {
  baseKey: "user-list",
  publicQueryOptions: (page: number) =>
    queryOptions({
      queryKey: [UserListApi.baseKey, "public", page],
      queryFn: () => getPublicLists(page),
      placeholderData: keepPreviousData,
    }),
  // * userId is in the key so another account never sees these from the cache
  mineQueryOptions: (userId: string, mediaId?: string) =>
    queryOptions({
      queryKey: [UserListApi.baseKey, "mine", userId, mediaId ?? "all"],
      queryFn: () => getMyLists(mediaId),
    }),
  byUserInfiniteQueryOptions: (username: string) =>
    infiniteQueryOptions({
      queryKey: [UserListApi.baseKey, "user", username],
      queryFn: ({ pageParam }) => getUserLists(username, pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
  favoritesInfiniteQueryOptions: (userId: string) =>
    infiniteQueryOptions({
      queryKey: [UserListApi.baseKey, "favorites", userId],
      queryFn: ({ pageParam }) =>
        nestApi.get<UserListPage>(
          BACKEND_ROUTES.favoriteLists({
            page: pageParam,
            limit: LISTS_PAGE_SIZE,
          }),
        ),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
  byIdQueryOptions: (id: string) =>
    queryOptions({
      queryKey: [UserListApi.baseKey, "detail", id],
      queryFn: () => getList(id),
    }),
  itemsInfiniteQueryOptions: (id: string) =>
    infiniteQueryOptions({
      queryKey: [UserListApi.baseKey, "items", id],
      queryFn: ({ pageParam }) => getListItems(id, pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
};

export async function getPublicLists(page: number) {
  return nestApi.get<UserListPage>(
    BACKEND_ROUTES.publicLists({ page, limit: LISTS_PAGE_SIZE }),
  );
}

export async function getMyLists(mediaId?: string) {
  return nestApi.get<MyUserLists>(BACKEND_ROUTES.myLists({ mediaId }));
}

export async function getUserLists(username: string, page: number) {
  return nestApi.get<UserListPage>(
    BACKEND_ROUTES.userLists(username, { page, limit: LISTS_PAGE_SIZE }),
  );
}

export async function getList(id: string) {
  return nestApi.get<UserList>(BACKEND_ROUTES.list(id));
}

export async function getListItems(id: string, page: number) {
  return nestApi.get<UserListItemPage>(
    BACKEND_ROUTES.listItems(id, { page, limit: LIST_ITEMS_PAGE_SIZE }),
  );
}

export async function createList(body: SaveUserListBody) {
  return nestApi.post<UserList>(BACKEND_ROUTES.createList(), { json: body });
}

export async function updateList(id: string, body: SaveUserListBody) {
  return nestApi.put<UserList>(BACKEND_ROUTES.list(id), { json: body });
}

export async function deleteList(id: string) {
  return nestApi.delete<void>(BACKEND_ROUTES.list(id));
}

export async function addListItem(id: string, mediaId: string) {
  return nestApi.put<void>(BACKEND_ROUTES.listItem(id, mediaId));
}

export async function removeListItem(id: string, mediaId: string) {
  return nestApi.delete<void>(BACKEND_ROUTES.listItem(id, mediaId));
}
