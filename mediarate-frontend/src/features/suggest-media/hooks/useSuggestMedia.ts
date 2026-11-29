import {
  getExistingMediaId,
  MediaApi,
  suggestMedia,
} from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useSuggestMedia() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { mutate, isPending, variables } = useMutation({
    mutationFn: suggestMedia,
    onSuccess: (media) => {
      queryClient.invalidateQueries({ queryKey: [MediaApi.baseKey] });
      toast.success(`${media.title} was added!`);
      router.push(ROUTES.media(media.id));
    },
    onError: (error) => {
      const existingId = getExistingMediaId(error);

      if (existingId) {
        toast.info("This media is already on Mediarate");
        router.push(ROUTES.media(existingId));
        return;
      }

      toast.error(error.message);
    },
  });

  return { mutate, isPending, variables };
}
