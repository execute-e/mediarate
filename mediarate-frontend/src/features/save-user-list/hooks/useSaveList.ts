import {
  createList,
  SaveUserListBody,
  updateList,
  UserListApi,
} from "@/src/entities/user-list";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// * without a listId a new list is created
export function useSaveList(listId?: string) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (body: SaveUserListBody) =>
      listId ? updateList(listId, body) : createList(body),
    onSuccess: (saved) => {
      toast.success(listId ? "List saved" : "List created");
      queryClient.setQueryData(
        UserListApi.byIdQueryOptions(saved.id).queryKey,
        saved,
      );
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
