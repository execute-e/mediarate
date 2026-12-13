import { login, useSessionActions } from "@/src/entities/session";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { BanInfo, getBanInfo } from "@/src/shared/api/lib/ban";
import { trackEvent } from "@/src/shared/lib/analytics";
import { ROUTES } from "@/src/shared/const/routes";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export type BannedLogin = BanInfo & { username: string; password: string };

interface UseLoginParams {
  // * the password is right, but the email isn't confirmed yet (403)
  onUnverified: (username: string) => void;
  // * the password is right, but the account is blocked (also 403)
  onBanned: (login: BannedLogin) => void;
}

export function useLogin({ onUnverified, onBanned }: UseLoginParams) {
  const { setSession } = useSessionActions();
  const router = useRouter();

  const { mutate, isPending, error } = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      trackEvent("login");
      setSession(user);
      router.push(ROUTES.home());
    },
    onError: (e, { username, password }) => {
      const ban = getBanInfo(e);
      if (ban) return onBanned({ ...ban, username, password });
      if (e instanceof ApiError && e.status === 403) onUnverified(username);
    },
  });

  return { mutate, isPending, error };
}
