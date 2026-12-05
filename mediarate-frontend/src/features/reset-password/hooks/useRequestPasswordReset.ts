import { requestPasswordReset } from "@/src/entities/session";
import { useMutation } from "@tanstack/react-query";

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: requestPasswordReset });
}
