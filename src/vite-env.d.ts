/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  /** "true" = pakai API tiruan di `src/mocks`. Hanya berlaku saat `npm run dev`. */
  readonly VITE_API_MOCK?: string;
  readonly VITE_APP_NAME: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}