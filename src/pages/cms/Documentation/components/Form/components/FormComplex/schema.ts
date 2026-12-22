import { z } from "zod";

import type { FormComplexValues } from "@/types/form-complex.types";

/**
 * Validasi hanya ada di tab "Data Diri" (5 field wajib).
 * Tab lain sengaja tanpa validasi.
 */
export const formComplexSchema: z.ZodType<FormComplexValues, FormComplexValues> = z.object({
  personal: z.object({
    fullName: z.string().trim().min(1, "Nama lengkap wajib diisi"),
    email: z.string().trim().min(1, "Email wajib diisi"),
    phone: z.string().trim().min(1, "No. HP wajib diisi"),
    birthDate: z.string().min(1, "Tanggal lahir wajib diisi"),
    gender: z.string().min(1, "Jenis kelamin wajib dipilih"),
  }),
  address: z.object({
    address: z.string(),
    province: z.string(),
    city: z.string(),
    postalCode: z.string(),
  }),
  preferences: z.object({
    interests: z.array(z.string()),
    newsletter: z.boolean(),
    theme: z.string(),
    notes: z.string(),
    rating: z.number(),
  }),
  attachments: z.object({
    avatar: z.array(z.custom<File>()),
    documents: z.array(z.custom<File>()),
  }),
});
