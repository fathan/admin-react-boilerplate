import type { ServerSideParams } from "@/types/datatable.types";
import type { CreateUserPayload } from "@/types/user.types";

/** Role yang dipakai di form demo. */
export const DEMO_ROLES = ["admin", "editor", "viewer"] as const;

export type DemoRole = (typeof DEMO_ROLES)[number];

/** Payload create dengan role yang pasti salah satu DEMO_ROLES, supaya cocok dengan schema form demo. */
export type SampleUser = Omit<CreateUserPayload, "role" | "status"> & { role: DemoRole };

/** Email yang sudah terdaftar di API tiruan (`src/mocks/accounts.ts`), untuk memancing error 422. */
export const TAKEN_EMAIL = "admin@example.com";

/** Parameter list paling sederhana: halaman pertama, tanpa pencarian dan urutan. */
export const firstPage = (pageSize = 5): ServerSideParams => ({
  page: 1,
  pageSize,
  search: "",
  sorting: [],
});

/** Data user contoh dengan email unik, supaya submit berulang tidak ditolak karena email kembar. */
export const makeSampleUser = (): SampleUser => {
  const suffix = Date.now().toString(36).slice(-5);

  return {
    name: `Budi Contoh ${suffix}`,
    email: `budi.${suffix}@example.com`,
    password: "rahasia123",
    role: "viewer",
  };
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export type FormDataEntry = {
  key: string;
  /** Untuk file: nama, ukuran, dan tipe. Selain itu: string yang benar-benar dikirim. */
  value: string;
  isFile: boolean;
};

/** Isi FormData dalam bentuk yang bisa dibaca. Key boleh berulang, misalnya `tags[]`. */
export const describeFormData = (formData: FormData): FormDataEntry[] =>
  Array.from(formData.entries()).map(([key, value]) =>
    value instanceof File
      ? { key, value: `${value.name} (${formatBytes(value.size)}, ${value.type || "tanpa tipe"})`, isFile: true }
      : { key, value, isFile: false }
  );
