"use client";

import { UserList } from "@/src/entities/user-list";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/shared/components/ui/dialog";
import { UserListForm } from "./user-list-form";

interface UserListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // * without a list the dialog creates a new one
  list?: UserList;
  onSaved?: (saved: UserList) => void;
}

export function UserListDialog({
  open,
  onOpenChange,
  list,
  onSaved,
}: UserListDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{list ? "Edit list" : "New list"}</DialogTitle>
        </DialogHeader>
        {/* content unmounts on close, so the form resets by itself */}
        <UserListForm
          list={list}
          onSaved={(saved) => {
            onOpenChange(false);
            onSaved?.(saved);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
