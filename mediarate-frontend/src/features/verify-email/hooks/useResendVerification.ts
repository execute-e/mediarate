import { resendVerification } from "@/src/entities/session";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RESEND_COOLDOWN_SECONDS } from "../const/verify-email-const";

// * initialCooldown: right after the signup the first email is already on its way
export function useResendVerification(username: string, initialCooldown = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialCooldown);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const { mutate, isPending } = useMutation({
    mutationFn: () => resendVerification(username),
    onSuccess: () => {
      toast.success("We sent a new link, check your email");
      setSecondsLeft(RESEND_COOLDOWN_SECONDS);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { resend: () => mutate(), isPending, secondsLeft };
}
