import { Stack } from "@chakra-ui/react";
import { ExternalLink } from "lucide-react";

import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const PAGES = [
  { path: "login", name: "Login", note: "Kartu kaca di atas siluet dashboard. Ini halaman login utama." },
  { path: "login-split-carousel", name: "Login Split Carousel", note: "Tiga fitur bergantian di panel kiri." },
  { path: "login-split-image", name: "Login Split Image", note: "Gambar penuh di panel kanan." },
  { path: "login-split-gradient", name: "Login Split Gradient", note: "Gradient warna merek dan teks besar." },
  { path: "login-split-mockup", name: "Login Split Mockup", note: "Tiruan dashboard di panel kanan." },
  { path: "forgot-password", name: "Lupa Password", note: "Meminta link untuk membuat password baru." },
  { path: "register", name: "Register", note: "Membuat akun, dengan indikator kekuatan password." },
];

const DocAuthPages = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Daftar halaman"
      description={
        <>
          Halaman aslinya ada di <code>/auth/*</code> dan hanya bisa dibuka tamu. Link di bawah membuka preview-nya, jadi
          kamu tidak perlu logout. Form di preview tetap memanggil API: login yang berhasil mengganti sesimu, dan login
          yang gagal mengakhirinya.
        </>
      }
      fileName="src/routes/public/auth.routes.tsx"
      code={`// Ganti halaman login utama
{
  path: "login",
  lazy: lazyPage(() => import("@/pages/auth/LoginSplitImage")),
},`}
    >
      <ul className="divide-y divide-gray-200 dark:divide-white/10">
        {PAGES.map(({ path, name, note }) => (
          <li key={path} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
            <div>
              <p className="font-medium">{name}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{note}</p>
            </div>
            <a
              href={`/preview/auth/${path}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Buka preview ${name} di tab baru`}
              className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:underline dark:text-primary-400"
            >
              Buka preview <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </li>
        ))}
      </ul>
    </DocExample>

    <DocExample
      title="2. Membuat varian split"
      description={
        <>
          Semua varian memakai <code>AuthSplitLayout</code> dan <code>LoginForm</code>, jadi cukup buat panel sampingnya.
          Panel disembunyikan di layar kecil.
        </>
      }
      code={`import { AuthSplitLayout } from "@/pages/auth/Shared/AuthSplitLayout";
import { LoginForm } from "@/pages/auth/Shared/LoginForm";

export default function LoginSplitCustom() {
  return (
    <AuthSplitLayout
      asideSide="right"
      asideClassName="bg-digital-blue-700"
      aside={<MyPanel />}
    >
      <LoginForm title="Masuk" description="Pakai akun kantor." />
    </AuthSplitLayout>
  );
}`}
    >
      <p className="text-sm">
        Untuk varian gambar, ganti <code>src/assets/images/auth-cover.svg</code> dengan foto sendiri.
      </p>
    </DocExample>

    <DocExample
      title="3. Endpoint"
      description="Sesuaikan alamatnya dengan backend. Role akun baru harus ditentukan backend, bukan dikirim dari form."
      fileName="src/services/auth.service.ts"
      code={`POST /cms/authentication/login             { email, password }
POST /cms/authentication/register          { name, email, password, password_confirmation }
POST /cms/authentication/forgot-password   { email }`}
      language="bash"
    >
      <p className="text-sm">
        Endpoint lupa password sebaiknya selalu menjawab berhasil, supaya orang lain tidak bisa menebak email yang
        terdaftar.
      </p>
    </DocExample>
  </Stack>
);

export default DocAuthPages;
