import { getProfile } from "@/src/entities/user";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { ProfilePage } from "@/src/views/profile-page";
import { notFound } from "next/navigation";

// * fetched on the server, so an unknown username gets a real 404 status
async function loadProfile(username: string) {
  try {
    return await getProfile(username);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
}

export default async function ProfileRoutePage({
  params,
}: PageProps<"/user/[username]">) {
  const { username } = await params;
  const profile = await loadProfile(username);

  return <ProfilePage profile={profile} />;
}
