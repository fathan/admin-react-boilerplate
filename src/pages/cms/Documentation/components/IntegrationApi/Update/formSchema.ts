import { z } from "zod";

export const formSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi"),
  email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid"),
  /** Kosong berarti password lama tetap dipakai. */
  password: z.string().refine((value) => value === "" || value.length >= 8, "Minimal 8 karakter, atau kosongkan"),
  role: z.string().min(1, "Pilih role"),
  status: z.enum(["active", "inactive"]),
});

export type FormSchemaType = z.infer<typeof formSchema>;
