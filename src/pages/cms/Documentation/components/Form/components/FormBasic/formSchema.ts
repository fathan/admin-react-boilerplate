import { z } from "zod";

/** Pilihan jenis kelamin untuk radio group */
export const GENDER_OPTIONS = [
  { label: "Laki-laki", value: "male" },
  { label: "Perempuan", value: "female" },
] as const;

/** Pilihan negara untuk select (nilai berupa objek `{ label, value }`) */
export const COUNTRY_OPTIONS = [
  { label: "Indonesia", value: "id" },
  { label: "Malaysia", value: "my" },
  { label: "Singapura", value: "sg" },
  { label: "Thailand", value: "th" },
] as const;

const optionSchema = z.object({
  label: z.string(),
  value: z.string(),
});

// `: boolean` menjaga tipe `country` tetap bisa null, sesuai nilai awal form.
export const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(50, "Nama maksimal 50 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  age: z
    .number({ error: "Umur harus berupa angka" })
    .int("Umur harus bilangan bulat")
    .min(17, "Minimal 17 tahun")
    .max(100, "Maksimal 100 tahun"),
  description: z.string().max(200, "Maksimal 200 karakter"),
  gender: z.string().min(1, "Pilih jenis kelamin"),
  country: optionSchema.nullable().refine((value): boolean => value !== null, {
    message: "Pilih negara",
  }),
  isActive: z.boolean(),
  agree: z.boolean().refine((value) => value === true, {
    message: "Anda harus menyetujui syarat dan ketentuan",
  }),
});

export type FormSchemaType = z.infer<typeof formSchema>;
