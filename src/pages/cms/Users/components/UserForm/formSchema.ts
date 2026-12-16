import { z } from "zod";

import { ROLES } from "@/types/auth.types";

const MIN_PASSWORD_LENGTH = 8;

/** Saat edit, password boleh dikosongkan supaya password lama tetap dipakai. */
export const createUserFormSchema = ({ isEdit }: { isEdit: boolean }) =>
  z.object({
    name: z.string().trim().min(1, "Name is required").max(255, "Name is too long"),
    email: z.string().trim().min(1, "Email is required").email("Email format is not valid"),
    password: z
      .string()
      .refine(
        (value) => (isEdit && value === "") || value.length >= MIN_PASSWORD_LENGTH,
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
      ),
    role: z
      .object({ label: z.string(), value: z.enum(ROLES) })
      .nullable()
      .refine((option): boolean => option !== null, "Role is required"),
    isActive: z.boolean(),
  });

export type UserFormValues = z.infer<ReturnType<typeof createUserFormSchema>>;
