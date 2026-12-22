import { AuthSplitLayout } from "@/pages/auth/Shared/AuthSplitLayout";
import { LoginForm } from "@/pages/auth/Shared/LoginForm";

/* Warna dari tailwind.config.js: digital-blue, accent, dan brand */
const GRADIENT = [
  "radial-gradient(60% 45% at 95% 5%, #ef9f64 0%, transparent 100%)",
  "radial-gradient(70% 55% at 60% 25%, #d96532cc 0%, transparent 100%)",
  "radial-gradient(80% 60% at 5% 35%, #556ce6 0%, transparent 100%)",
  "radial-gradient(90% 60% at 80% 75%, #003D99 0%, transparent 100%)",
  "linear-gradient(#002966, #000E24)",
].join(", ");

export default function LoginSplitGradient() {
  return (
    <AuthSplitLayout
      aside={
        <div className="flex h-full flex-col justify-end p-10 text-white xl:p-14" style={{ background: GRADIENT }}>
          <p className="text-6xl font-semibold leading-[1.02] tracking-tighter xl:text-7xl">
            Tulis.
            <br />
            Tinjau.
            <br />
            Terbitkan.
          </p>
          <p className="mt-6 max-w-sm text-lg text-white/85">Artikel, halaman, dan media dikelola dari satu tempat.</p>
        </div>
      }
    >
      <LoginForm title="Selamat datang kembali" description="Masuk untuk melanjutkan pekerjaanmu." />
    </AuthSplitLayout>
  );
}
