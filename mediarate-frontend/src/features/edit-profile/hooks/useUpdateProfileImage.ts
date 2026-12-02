import { useSessionActions } from "@/src/entities/session";
import { updateAvatar, updateBanner } from "@/src/entities/user";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { profileImageSchema } from "../model/profile-image-schema";

const uploaders = {
  avatar: updateAvatar,
  banner: updateBanner,
};

export function useUpdateProfileImage(type: keyof typeof uploaders) {
  const router = useRouter();
  const { invalidateSession } = useSessionActions();

  const { mutate, isPending } = useMutation({
    mutationFn: async (file: File) => {
      const result = profileImageSchema.safeParse(file);
      if (!result.success) {
        throw new Error(result.error.issues[0].message);
      }
      return uploaders[type](file);
    },
    onSuccess: () => {
      // * the profile page is rendered on the server, refresh re-fetches it
      router.refresh();
      // * returning the promise keeps isPending until the fresh session
      // * (shown in the edit dialog) is loaded
      return invalidateSession();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { mutate, isPending };
}
