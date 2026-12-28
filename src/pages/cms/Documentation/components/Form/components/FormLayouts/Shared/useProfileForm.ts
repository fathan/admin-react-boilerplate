import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

/** Satu skema untuk semua demo tata letak. Hanya nama dan email yang wajib. */
const profileSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter"),
  email: z.email("Email tidak valid"),
  phone: z.string(),
  position: z.string(),
  address: z.string(),
  city: z.string(),
  postalCode: z.string().regex(/^(\d{5})?$/, "Kode pos harus 5 angka"),
  bio: z.string().max(200, "Maksimal 200 karakter"),
  department: z.object({ label: z.string(), value: z.string() }).nullable(),
  contact: z.string(),
  isActive: z.boolean(),
});

export type ProfileValues = z.infer<typeof profileSchema>;

const EMPTY_PROFILE: ProfileValues = {
  name: "",
  email: "",
  phone: "",
  position: "",
  address: "",
  city: "",
  postalCode: "",
  bio: "",
  department: null,
  contact: "email",
  isActive: true,
};

export const DEPARTMENT_OPTIONS = [
  { label: "Engineering", value: "engineering" },
  { label: "Marketing", value: "marketing" },
  { label: "Finance", value: "finance" },
];

export const CONTACT_OPTIONS = [
  { label: "Email", value: "email" },
  { label: "Telepon", value: "phone" },
];

/** State form untuk demo: validasi, simulasi kirim, dan reset. */
export const useProfileForm = () => {
  const [savedName, setSavedName] = useState<string>();
  const form = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: EMPTY_PROFILE });

  const submit = form.handleSubmit(async ({ name }) => {
    setSavedName(undefined);
    // Simulasi kirim ke server
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSavedName(name);
  });

  const reset = () => {
    form.reset();
    setSavedName(undefined);
  };

  return { ...form, submit, reset, savedName };
};
