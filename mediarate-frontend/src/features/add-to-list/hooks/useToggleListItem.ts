import {
  addListItem,
  removeListItem,
  UserListApi,
} from "@/src/entities/user-list";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface ToggleListItem {
  listId: string;
  mediaId: string;
  add: boolean;
}

export function useToggleListItem() {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: ({ listId, mediaId, add }: ToggleListItem) =>
      add ? addListItem(listId, mediaId) : removeListItem(listId, mediaId),
    onSuccess: (_, { add }) => {
      toast.success(add ? "Added to the list" : "Removed from the list");
      // * items, counters and cover previews all changed
      return queryClient.invalidateQueries({
        queryKey: [UserListApi.baseKey],
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { mutate, isPending };
}
