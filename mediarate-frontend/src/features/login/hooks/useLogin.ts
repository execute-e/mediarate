import { login, useSessionActions } from "@/src/entities/session";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { ROUTES } from "@/src/shared/const/routes";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

// * onUnverified: the password is right, but the email isn't confirmed yet (403)
export function useLogin(onUnverified: (username: string) => void) {
  const { setSession } = useSessionActions();
  const router = useRouter();

  const { mutate, isPending, error } = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      setSession(user);
      router.push(ROUTES.home());
    },
    onError: (e, { username }) => {
      if (e instanceof ApiError && e.status === 403) onUnverified(username);
    },
  });

  return { mutate, isPending, error };
}
