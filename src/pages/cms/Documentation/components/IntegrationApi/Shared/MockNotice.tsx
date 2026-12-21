import BaseAlert from "@/components/shared/atoms/BaseAlert";

/** Sama dengan syarat di `src/main.tsx`. */
export const IS_MOCK_API = import.meta.env.DEV && import.meta.env.VITE_API_MOCK === "true";

/** Pemberitahuan di atas halaman yang demonya benar-benar mengirim request. */
export const MockNotice = () =>
  IS_MOCK_API ? (
    <BaseAlert
      status="info"
      title="API tiruan aktif (VITE_API_MOCK=true)"
      description="Request di halaman ini dijawab oleh src/mocks/handlers.ts tanpa backend. Data yang dibuat, diubah, atau dihapus kembali seperti semula setelah halaman di-refresh."
    />
  ) : (
    <BaseAlert
      status="warning"
      title="Demo memanggil backend asli"
      description={`Request dikirim ke ${import.meta.env.VITE_API_URL}. Demo create, update, dan delete akan mengubah data sungguhan.`}
    />
  );
