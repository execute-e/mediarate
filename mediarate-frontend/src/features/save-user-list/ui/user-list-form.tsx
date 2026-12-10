"use client";

import { UserList } from "@/src/entities/user-list";
import { FormTextField } from "@/src/shared/components/form/form-text-field";
import { Button } from "@/src/shared/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/src/shared/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";
import { Textarea } from "@/src/shared/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Globe, Lock } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useSaveList } from "../hooks/useSaveList";
import { UserListFormValues, userListSchema } from "../model/user-list-schema";

interface UserListFormProps {
  list?: UserList;
  onSaved: (saved: UserList) => void;
}

export function UserListForm({ list, onSaved }: UserListFormProps) {
  const { mutate, isPending } = useSaveList(list?.id);
  const form = useForm<UserListFormValues>({
    resolver: zodResolver(userListSchema),
    defaultValues: {
      name: list?.name ?? "",
      description: list?.description ?? "",
      visibility: list?.isPublic ? "public" : "private",
    },
  });

  const onSubmit = ({ name, description, visibility }: UserListFormValues) => {
    mutate(
      {
        name,
        description: description || undefined,
        isPublic: visibility === "public",
      },
      { onSuccess: onSaved },
    );
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <FieldGroup>
        <FormTextField
          control={form.control}
          name="name"
          label="Name"
          placeholder="Movies to rewatch"
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="list-description">Description</FieldLabel>
              <Textarea
                {...field}
                id="list-description"
                rows={3}
                placeholder="Optional"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="visibility"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="list-visibility">Who can see it</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="list-visibility" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">
                    <Lock />
                    Private
                  </SelectItem>
                  <SelectItem value="public">
                    <Globe />
                    Public
                  </SelectItem>
                </SelectContent>
              </Select>
              <FieldDescription>
                {field.value === "public"
                  ? "Everyone can see it, on your profile and in User lists"
                  : "Only you can see it"}
              </FieldDescription>
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" disabled={isPending} className="self-end">
        {list ? "Save changes" : "Create list"}
      </Button>
    </form>
  );
}
