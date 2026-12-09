"use client";

import {
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_SOURCES,
  MediaType,
} from "@/src/entities/media";
import { useSession } from "@/src/entities/session";
import { Button } from "@/src/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/shared/components/ui/dialog";
import { ROUTES } from "@/src/shared/const/routes";
import { Plus } from "lucide-react";
import Link from "next/link";
import { SuggestMediaSearch } from "./suggest-media-search";

interface SuggestMediaDialogProps {
  type: MediaType;
  initialQuery?: string;
}

export function SuggestMediaDialog({
  type,
  initialQuery,
}: SuggestMediaDialogProps) {
  const session = useSession();

  if (!session) {
    return (
      <Button variant="outline" asChild>
        <Link href={ROUTES.auth()}>Sign in to suggest media</Link>
      </Button>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Plus />
          Suggest media
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Suggest a {MEDIA_TYPE_LABELS[type].singularLower}
          </DialogTitle>
          <DialogDescription>
            Find it on {MEDIA_TYPE_SOURCES[type]} and it will be added to
            Mediarate
          </DialogDescription>
        </DialogHeader>
        {/* content unmounts on close, so the search state resets by itself */}
        <SuggestMediaSearch type={type} initialQuery={initialQuery} />
      </DialogContent>
    </Dialog>
  );
}
