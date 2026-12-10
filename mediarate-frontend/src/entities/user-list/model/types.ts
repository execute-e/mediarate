import { Schema } from "@/src/shared/api/lib/api-types";

export type UserList = Schema<"UserListResponseDto">;
export type UserListPage = Schema<"UserListListResponseDto">;
export type MyUserLists = Schema<"MyUserListsResponseDto">;
export type UserListItem = Schema<"UserListItemResponseDto">;
export type UserListItemPage = Schema<"UserListItemListResponseDto">;
export type SaveUserListBody = Schema<"SaveUserListDto">;
