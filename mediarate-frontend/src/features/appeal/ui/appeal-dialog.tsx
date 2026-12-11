"use client";

import { nestApi } from "@/src/shared/api/instances/nest-api";
import { ApiError } from "@/src/shared/api/lib/api-error";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/shared/components/ui/dialog";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppealForm } from "./appeal-form";

interface AppealDialogProps {
  // * null closes the dialog
  sanctionId: string | null;
  title: string;
  onClose: () => void;
  onSent: () => void;
}

export function AppealDialog({
  sanctionId,
  title,
  onClose,
  onSent,
}: AppealDialogProps) {
  const { mutate, isPending } = useMutation({
    mutationFn: (body: { sanctionId: string; text: string }) =>
      nestApi.post(BACKEND_ROUTES.createAppeal(), { json: body }),
    onSuccess: () => {
      toast.success("Your appeal was sent");
      onSent();
      onClose();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        toast.info("You have already appealed this decision");
        onSent();
        onClose();
        return;
      }
      toast.error(capitalize(error.message));
    },
  });

  return (
    <Dialog open={!!sanctionId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Appeal</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {title}
          </DialogDescription>
        </DialogHeader>
        <AppealForm
          isPending={isPending}
          onSubmit={(text) => sanctionId && mutate({ sanctionId, text })}
        />
      </DialogContent>
    </Dialog>
  );
}
