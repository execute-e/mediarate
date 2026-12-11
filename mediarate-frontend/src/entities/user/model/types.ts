import { Schema } from "@/src/shared/api/lib/api-types";

export type UserProfile = Schema<"UserPublicProfileResponseDto">;

// * a blocked account comes back stripped: no id, name or pictures
export type ActiveUserProfile = UserProfile & {
  id: string;
  displayName: string;
  createdAt: string;
};

export function isActiveProfile(
  profile: UserProfile,
): profile is ActiveUserProfile {
  return !profile.isBanned;
}
