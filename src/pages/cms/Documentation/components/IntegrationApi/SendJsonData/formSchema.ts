import { z } from "zod";

import { DEMO_ROLES } from "../Shared/demoData";

export const formSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi"),
  email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  role: z.enum(DEMO_ROLES, { message: "Pilih role" }),
});

export type FormSchemaType = z.infer<typeof formSchema>;
