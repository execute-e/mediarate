"use client";

import { useSession } from "@/src/entities/session";
import { Button } from "@/src/shared/components/ui/button";
import { ROUTES } from "@/src/shared/const/routes";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserListDialog } from "./user-list-dialog";

export function CreateListButton() {
  const session = useSession();
  const router = useRouter();
  const [isOpen, setOpen] = useState(false);

  if (!session) {
    return (
      <Button variant="outline" asChild>
        <Link href={ROUTES.auth()}>Sign in to create a list</Link>
      </Button>
    );
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus />
        New list
      </Button>
      <UserListDialog
        open={isOpen}
        onOpenChange={setOpen}
        onSaved={(saved) => router.push(ROUTES.list(saved.id))}
      />
    </>
  );
}
