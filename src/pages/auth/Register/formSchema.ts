import { z } from "zod";

import { getPasswordStrength } from "@/components/shared/atoms/BasePasswordStrengthInput/utils";

export const formSchema = z
  .object({
    name: z.string().trim().min(3, "Nama minimal 3 karakter").max(50, "Nama maksimal 50 karakter"),
    email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
    password: z.string().refine((value) => getPasswordStrength(value).isValid, "Penuhi semua syarat password"),
    password_confirmation: z.string().min(1, "Ulangi password"),
  })
  .refine((values) => values.password === values.password_confirmation, {
    path: ["password_confirmation"],
    message: "Password tidak sama",
  });

export type FormSchemaType = z.infer<typeof formSchema>;
