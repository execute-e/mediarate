import { useSessionActions } from "@/src/entities/session";
import { updateProfile } from "@/src/entities/user/api/user-api";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useUpdateProfile() {
  const router = useRouter();
  const { invalidateSession } = useSessionActions();

  const { mutate, isPending } = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      invalidateSession();
      // * the profile page is rendered on the server, refresh re-fetches it
      router.refresh();
      toast.success("Profile was successfully updated!");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  return { mutate, isPending };
}
