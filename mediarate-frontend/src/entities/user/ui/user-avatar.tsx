import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar";
import { AvatarProps } from "radix-ui/avatar";

// * only what the avatar needs, so any user-like object fits (session, review author...)
interface AvatarUser {
  username: string;
  avatarUrl?: string | null;
}

interface UserAvatarProps extends AvatarProps {
  userData: AvatarUser;
  className?: string;
  size?: "default" | "sm" | "lg";
}

export function UserAvatar({
  userData,
  size = "default",
  className,
  ...props
}: UserAvatarProps) {
  return (
    <Avatar className={className} size={size} {...props}>
      <AvatarImage
        src={userData.avatarUrl ?? undefined}
        alt={`${userData.username} avatar`}
      />
      <AvatarFallback className="w-full h-full">
        {userData.username.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
