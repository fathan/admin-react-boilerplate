import { z } from "zod";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "0.0.0.0", "[::1]"];

const parseUrl = (value: string) => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

/** Alamat lengkap (`https://...`), atau path di domain yang sama (`/api`). */
const isApiUrl = (value: string) =>
  /^\/(?!\/)/.test(value) || ["http:", "https:"].includes(parseUrl(value)?.protocol ?? "");

const isLocalUrl = (value: string) => LOCAL_HOSTS.includes(parseUrl(value)?.hostname ?? "");

const flag = z.enum(["true", "false"], { error: 'harus "true" atau "false"' }).optional();

const envSchema = z.object({
  VITE_API_URL: z
    .string({ error: "wajib diisi" })
    .refine(isApiUrl, { error: 'harus berupa URL http(s) atau path seperti "/api"' }),
  VITE_APP_NAME: z.string({ error: "wajib diisi" }).min(1, { error: "wajib diisi" }),
  VITE_DEBUG: flag,
  VITE_API_MOCK: flag,
});

const releaseSchema = envSchema.extend({
  VITE_API_URL: envSchema.shape.VITE_API_URL.refine((value) => !isLocalUrl(value), {
    error: "tidak boleh mengarah ke localhost",
  }),
  VITE_DEBUG: flag.refine((value) => value !== "true", { error: 'tidak boleh "true"' }),
  VITE_API_MOCK: flag.refine((value) => value !== "true", { error: 'tidak boleh "true"' }),
});

/**
 * Hentikan Vite kalau isi `.env` salah, supaya kesalahannya ketahuan sebelum di-deploy.
 * `isRelease` = build staging atau production, yang aturannya lebih ketat.
 */
export const validateEnv = (env: Record<string, string | undefined>, { isRelease }: { isRelease: boolean }) => {
  const result = (isRelease ? releaseSchema : envSchema).safeParse(env);
  if (result.success) return;

  const problems = result.error.issues.map((issue) => `  - ${issue.path.join(".")} ${issue.message}`);
  throw new Error(`Environment variable tidak valid:\n${problems.join("\n")}`);
};
