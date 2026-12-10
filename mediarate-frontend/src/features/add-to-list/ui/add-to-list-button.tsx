"use client";

import { useSession } from "@/src/entities/session";
import { useMyLists } from "@/src/entities/user-list";
import { UserListDialog } from "@/src/features/save-user-list";
import { Button } from "@/src/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu";
import { ListPlus, Plus } from "lucide-react";
import { useState } from "react";
import { useToggleListItem } from "../hooks/useToggleListItem";

interface AddToListButtonProps {
  mediaId: string;
  className?: string;
}

export function AddToListButton({ mediaId, className }: AddToListButtonProps) {
  const session = useSession();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  // * loaded only once the menu is opened
  const { lists, isLoading, error } = useMyLists(mediaId, isMenuOpen);
  const { mutate, isPending } = useToggleListItem();

  if (!session) return null;

  return (
    <>
      {/* * not modal, so it doesn't fight the dialog for focus */}
      <DropdownMenu open={isMenuOpen} onOpenChange={setMenuOpen} modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={className}>
            <ListPlus />
            Add to list
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-h-72 w-56">
          {isLoading && <DropdownMenuLabel>Loading...</DropdownMenuLabel>}
          {error && <DropdownMenuLabel>{error.message}</DropdownMenuLabel>}
          {lists?.length === 0 && (
            <DropdownMenuLabel>You have no lists yet</DropdownMenuLabel>
          )}
          {lists?.map((list) => (
            <DropdownMenuCheckboxItem
              key={list.id}
              checked={list.containsMedia}
              disabled={isPending}
              // * the menu stays open to tick several lists at once
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={(add) =>
                mutate({ listId: list.id, mediaId, add })
              }
            >
              <span className="truncate">{list.name}</span>
            </DropdownMenuCheckboxItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setDialogOpen(true)}>
            <Plus />
            New list
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <UserListDialog
        open={isDialogOpen}
        onOpenChange={setDialogOpen}
        // * a list created from here is meant for this media
        onSaved={(saved) => mutate({ listId: saved.id, mediaId, add: true })}
      />
    </>
  );
}
