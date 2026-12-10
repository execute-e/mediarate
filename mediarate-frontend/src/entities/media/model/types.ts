import { Schema } from "@/src/shared/api/lib/api-types";
import { operations } from "@/src/shared/api/types/schema";

export type Media = Schema<"MediaResponseDto">;
export type MediaType = Media["type"];
// * genres, cast, trailer... "extras", because "details" already means the media itself
export type MediaExtras = Schema<"MediaDetailsDto">;
export type MediaPerson = Schema<"MediaPersonDto">;
export type ExternalMedia = Schema<"ExternalMediaResponseDto">;
export type SuggestMediaBody = Schema<"SuggestMediaDto">;
export type MediaList = Schema<"MediaListResponseDto">;
export type MediaListQuery = NonNullable<
  operations["MediaController_getList_v1"]["parameters"]["query"]
>;
