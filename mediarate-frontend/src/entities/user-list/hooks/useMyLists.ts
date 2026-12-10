import { useSession } from "@/src/entities/session";
import { useQuery } from "@tanstack/react-query";
import { UserListApi } from "../api/user-list-api";

// * with a mediaId every list also says whether it already has that media
export function useMyLists(mediaId?: string, enabled = true) {
  const session = useSession();
  const { data, isLoading, error } = useQuery({
    ...UserListApi.mineQueryOptions(session?.id ?? "", mediaId),
    enabled: enabled && !!session,
  });

  return { lists: data?.items, isLoading, error };
}
