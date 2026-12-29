import { z } from "zod";

export const postFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255, "Name is too long"),
  description: z.string().trim(),
  is_active: z.boolean(),
});

export type PostFormValues = z.infer<typeof postFormSchema>;
