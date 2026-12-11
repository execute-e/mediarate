"use client";

import { useSession } from "@/src/entities/session";
import { FollowApi, setFollowing } from "@/src/entities/user";
import { Button } from "@/src/shared/components/ui/button";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface FollowButtonProps {
  username: string;
  isFollowing: boolean;
  // * called right away, and again with the old value if the request fails
  onChange: (isFollowing: boolean) => void;
}

export function FollowButton({
  username,
  isFollowing,
  onChange,
}: FollowButtonProps) {
  const session = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (next: boolean) => setFollowing(username, next),
    onMutate: onChange,
    onSuccess: () => {
      // * the profile (counts, rating) comes from the server
      router.refresh();
      return queryClient.invalidateQueries({ queryKey: [FollowApi.baseKey] });
    },
    onError: (error, next) => {
      onChange(!next);
      toast.error(capitalize(error.message));
    },
  });

  return (
    <Button
      variant={isFollowing ? "outline" : "default"}
      aria-pressed={isFollowing}
      disabled={isPending}
      onClick={() =>
        session ? mutate(!isFollowing) : router.push(ROUTES.auth())
      }
    >
      {isFollowing ? "Following" : "Follow"}
    </Button>
  );
}
