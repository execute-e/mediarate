import { ReviewApi } from "@/src/entities/review";
import { UserListApi } from "@/src/entities/user-list";
import { nestApi } from "@/src/shared/api/instances/nest-api";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { patchById } from "../lib/patch-by-id";

export type ReactionTarget = "review" | "list";
export type Reaction = "like" | "favorite";

const FIELDS = {
  like: { flag: "likedByMe", count: "likeCount" },
  favorite: { flag: "favoritedByMe", count: "favoriteCount" },
} as const;

export function useToggleReaction(target: ReactionTarget, id: string) {
  const queryClient = useQueryClient();
  const baseKey =
    target === "review" ? ReviewApi.baseKey : UserListApi.baseKey;

  // * the same review or list sits in several caches (media page, profile, feed...)
  const apply = (reaction: Reaction, active: boolean) => {
    const { flag, count } = FIELDS[reaction];

    queryClient.setQueriesData({ queryKey: [baseKey] }, (data: unknown) =>
      patchById(data, id, (item) =>
        item[flag] === active
          ? item
          : {
              ...item,
              [flag]: active,
              [count]: Number(item[count]) + (active ? 1 : -1),
            },
      ),
    );
  };

  const { mutate, isPending } = useMutation({
    mutationFn: ({
      reaction,
      active,
    }: {
      reaction: Reaction;
      active: boolean;
    }) => {
      const path =
        target === "review"
          ? BACKEND_ROUTES.reviewReaction(id, reaction)
          : BACKEND_ROUTES.listReaction(id, reaction);

      return active ? nestApi.put(path) : nestApi.delete(path);
    },
    onMutate: async ({ reaction, active }) => {
      await queryClient.cancelQueries({ queryKey: [baseKey] });
      apply(reaction, active);
    },
    onError: (error, { reaction, active }) => {
      apply(reaction, !active);
      toast.error(capitalize(error.message));
    },
    onSettled: (_data, _error, { reaction }) => {
      if (reaction === "favorite") {
        return queryClient.invalidateQueries({
          queryKey: [baseKey, "favorites"],
        });
      }
    },
  });

  return { toggle: mutate, isPending };
}
