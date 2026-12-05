import { resetPassword, useSessionActions } from "@/src/entities/session";
import { ROUTES } from "@/src/shared/const/routes";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useResetPassword() {
  const { setSession } = useSessionActions();
  const router = useRouter();

  return useMutation({
    mutationFn: resetPassword,
    onSuccess: (user) => {
      setSession(user);
      toast.success("Password changed, you're logged in");
      // * replace: going back shouldn't lead to the used link
      router.replace(ROUTES.home());
    },
  });
}
