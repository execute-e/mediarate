import { register } from "@/src/entities/session";
import { trackEvent } from "@/src/shared/lib/analytics";
import { useMutation } from "@tanstack/react-query";

export interface RegisteredUser {
  username: string;
  email: string;
}

// * no session after the signup: the user has to open the link from the email first
export function useRegister(onRegistered: (user: RegisteredUser) => void) {
  const { mutate, isPending, error } = useMutation({
    mutationFn: register,
    onSuccess: ({ email }, { username }) => {
      trackEvent("signup");
      onRegistered({ username, email });
    },
  });

  return { mutate, isPending, error };
}
