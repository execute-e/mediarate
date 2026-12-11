import { AdminApi } from "@/src/entities/admin";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useModerationAction<Action extends string>(
  run: (action: Action) => Promise<void>,
  messages: Record<Action, string>,
) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: run,
    onSuccess: (_, action) => {
      toast.success(messages[action]);
    },
    onError: (error) => {
      toast.error(error.message);
    },
    // * after an error too: 409 means another admin got there first.
    // * returned, so the buttons stay disabled until the lists are fresh
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: [AdminApi.baseKey] }),
  });

  return { mutate, isPending };
}
