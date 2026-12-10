import {
  LIST_DESCRIPTION_MAX_LENGTH,
  LIST_NAME_MAX_LENGTH,
} from "@/src/entities/user-list";
import { z } from "zod";

export const userListSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Give your list a name")
    .max(LIST_NAME_MAX_LENGTH, `At most ${LIST_NAME_MAX_LENGTH} characters`),
  description: z
    .string()
    .trim()
    .max(
      LIST_DESCRIPTION_MAX_LENGTH,
      `At most ${LIST_DESCRIPTION_MAX_LENGTH} characters`,
    ),
  visibility: z.enum(["private", "public"]),
});

export type UserListFormValues = z.infer<typeof userListSchema>;
