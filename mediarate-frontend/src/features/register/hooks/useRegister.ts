import { register } from "@/src/entities/session";
import { useMutation } from "@tanstack/react-query";

export interface RegisteredUser {
  username: string;
  email: string;
}

// * no session after the signup: the user has to open the link from the email first
export function useRegister(onRegistered: (user: RegisteredUser) => void) {
  const { mutate, isPending, error } = useMutation({
    mutationFn: register,
    onSuccess: ({ email }, { username }) => onRegistered({ username, email }),
  });

  return { mutate, isPending, error };
}
