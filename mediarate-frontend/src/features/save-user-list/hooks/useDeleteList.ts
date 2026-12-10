import { deleteList, UserList, UserListApi } from "@/src/entities/user-list";
import { ROUTES } from "@/src/shared/const/routes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useDeleteList(list: UserList) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteList(list.id),
    onSuccess: () => {
      toast.success("List deleted");
      router.replace(ROUTES.profile(list.user.username));
      // * only the collections: refetching the deleted list itself would
      // * flash "not found" before the profile opens
      for (const scope of ["mine", "user", "public"]) {
        queryClient.invalidateQueries({
          queryKey: [UserListApi.baseKey, scope],
        });
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { mutate, isPending };
}
