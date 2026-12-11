"use client";

import { SessionUser } from "@/src/entities/session";
import { UserAvatar } from "@/src/entities/user";
import { useLogout } from "@/src/features/logout";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu";
import { ROUTES } from "@/src/shared/const/routes";
import Link from "next/link";

interface UserDropdownProps {
  user: SessionUser;
}

export function UserDropdown({ user }: UserDropdownProps) {
  const { mutate: logout, isPending } = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <UserAvatar userData={user} />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.profile(user.username)}>Profile</Link>
          </DropdownMenuItem>
          {user.role === "ADMIN" && (
            <DropdownMenuItem asChild>
              <Link href={ROUTES.admin()}>Admin</Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => logout()} disabled={isPending}>
            Log out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
