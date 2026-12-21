import { z } from "zod";

import { DEMO_ROLES } from "../Shared/demoData";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

/** Contoh 1: field biasa, dikirim sebagai multipart/form-data. */
export const formSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi"),
  email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  role: z.enum(DEMO_ROLES, { message: "Pilih role" }),
});

export type FormSchemaType = z.infer<typeof formSchema>;

/** Contoh 2: field biasa + satu foto (wajib) + beberapa dokumen (opsional). */
export const uploadFormSchema = formSchema.extend({
  avatar: z
    .instanceof(File, { message: "Pilih foto" })
    .refine((file) => file.size <= MAX_FILE_SIZE, "Ukuran foto maksimal 2 MB"),
  documents: z.array(z.instanceof(File)).max(3, "Maksimal 3 dokumen"),
  receive_newsletter: z.boolean(),
});

export type UploadFormSchemaType = z.infer<typeof uploadFormSchema>;
