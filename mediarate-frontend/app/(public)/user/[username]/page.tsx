import { getProfile, isActiveProfile } from "@/src/entities/user";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { ROUTES } from "@/src/shared/const/routes";
import {
  BASE_OPEN_GRAPH,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
} from "@/src/shared/const/site";
import { BannedProfile, ProfilePage } from "@/src/views/profile-page";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

// * fetched on the server, so an unknown username gets a real 404 status.
// * cache: generateMetadata and the page share one request
const loadProfile = cache(async (username: string) => {
  try {
    return await getProfile(username);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
});

export async function generateMetadata({
  params,
}: PageProps<"/user/[username]">): Promise<Metadata> {
  const { username } = await params;
  const profile = await loadProfile(username);

  if (!isActiveProfile(profile)) {
    return { title: `@${profile.username}`, robots: { index: false } };
  }

  const title = `${profile.displayName} (@${profile.username})`;
  const description = `Ratings and reviews by ${profile.displayName} on ${SITE_NAME}.`;
  const url = ROUTES.profile(profile.username);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...BASE_OPEN_GRAPH,
      type: "profile",
      username: profile.username,
      title,
      description,
      url,
      images: profile.avatarUrl
        ? [{ url: profile.avatarUrl, alt: profile.displayName }]
        : [DEFAULT_OG_IMAGE],
    },
    twitter: { card: profile.avatarUrl ? "summary" : "summary_large_image" },
  };
}

export default async function ProfileRoutePage({
  params,
}: PageProps<"/user/[username]">) {
  const { username } = await params;
  const profile = await loadProfile(username);

  if (!isActiveProfile(profile)) {
    return <BannedProfile username={profile.username} />;
  }

  // * key: nothing local (like a follow in flight) carries over to another profile
  return <ProfilePage key={profile.username} profile={profile} />;
}
