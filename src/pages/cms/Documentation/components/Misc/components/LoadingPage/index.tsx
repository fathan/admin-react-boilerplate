import { useEffect, useState, type ReactNode } from "react";
import { Stack } from "@chakra-ui/react";
import { Leaf } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseLoadingDots from "@/components/shared/atoms/BaseLoadingDots";
import AppLoadingPage from "@/components/shared/organisms/AppLoadingPage";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "variant", type: '"spinner" | "dots" | "logo"', defaultValue: '"spinner"', note: "Bentuk indikatornya." },
  { name: "title", type: "string", defaultValue: '"Memuat halaman"', note: "Teks utama, juga dibacakan pembaca layar." },
  { name: "description", type: "ReactNode", note: "Penjelasan singkat di bawah judul." },
  { name: "logo", type: "ReactNode", defaultValue: "logo aplikasi", note: "Logo untuk varian logo." },
  { name: "progress", type: "number", note: "Kemajuan 0 sampai 100. Kosongkan jika tidak diketahui." },
  { name: "isFullScreen", type: "boolean", defaultValue: "true", note: "false untuk mengisi satu bagian halaman saja." },
  { name: "delay", type: "number", defaultValue: "150", note: "Jeda sebelum tampil (ms), supaya tidak berkedip saat datanya cepat siap." },
  { name: "slowAfter", type: "number", note: "Tampilkan slowText setelah sekian milidetik." },
  { name: "slowText", type: "string", defaultValue: '"Prosesnya lebih lama…"', note: "Pesan saat prosesnya lama." },
  { name: "onRetry", type: "() => void", note: 'Tombol "Coba lagi" yang muncul bersama slowText.' },
];

const Frame = ({ children }: { children: ReactNode }) => (
  <div className="rounded-xl border border-gray-200 dark:border-white/10">{children}</div>
);

const FULL_SCREEN_MS = 2500;

const FullScreenDemo = () => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setIsLoading(false), FULL_SCREEN_MS);
    return () => clearTimeout(timer);
  }, [isLoading]);

  return (
    <>
      <BaseButton onClick={() => setIsLoading(true)}>Tampilkan selama 2,5 detik</BaseButton>
      {isLoading && <AppLoadingPage variant="logo" title="Menyiapkan dashboard" />}
    </>
  );
};

const ProgressDemo = () => {
  const [progress, setProgress] = useState(0);
  const isDone = progress >= 100;

  useEffect(() => {
    if (isDone) return;
    const timer = setInterval(() => setProgress((current) => Math.min(current + 4, 100)), 250);
    return () => clearInterval(timer);
  }, [isDone]);

  return (
    <>
      <Frame>
        <AppLoadingPage
          isFullScreen={false}
          title={isDone ? "Impor selesai" : "Mengimpor data pelanggan"}
          description={isDone ? "Semua baris sudah tersimpan." : "Jangan tutup halaman ini."}
          variant="dots"
          progress={progress}
        />
      </Frame>
      <BaseButton size="sm" variant="outline" onClick={() => setProgress(0)}>
        Ulangi
      </BaseButton>
    </>
  );
};

const SlowDemo = () => {
  const [attempt, setAttempt] = useState(1);

  return (
    <Frame>
      {/* key baru mengulang hitungan waktunya */}
      <AppLoadingPage
        key={attempt}
        isFullScreen={false}
        title="Mengambil laporan"
        slowAfter={3000}
        onRetry={() => setAttempt((current) => current + 1)}
      />
    </Frame>
  );
};

const DocMiscLoadingPage = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Satu layar penuh"
      description="Menutupi seluruh layar, cocok saat aplikasi baru dibuka atau setelah login. Boilerplate ini sudah memakainya saat pertama dibuka, lewat PageLoader."
      code={`import AppLoadingPage from "@/components/shared/organisms/AppLoadingPage";

if (isLoading) return <AppLoadingPage variant="logo" title="Menyiapkan dashboard" />;`}
    >
      <FullScreenDemo />
    </DocExample>

    <DocExample
      title="2. Varian"
      description={
        <>
          Tiga indikator tersedia. Contoh ini memakai <code>isFullScreen={"{false}"}</code> supaya hanya mengisi
          kotaknya.
        </>
      }
      code={`<AppLoadingPage isFullScreen={false} variant="spinner" />
<AppLoadingPage isFullScreen={false} variant="dots" />
<AppLoadingPage isFullScreen={false} variant="logo" />`}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {(["spinner", "dots", "logo"] as const).map((variant) => (
          <Frame key={variant}>
            <AppLoadingPage isFullScreen={false} variant={variant} title={variant} />
          </Frame>
        ))}
      </div>
    </DocExample>

    <DocExample
      title="3. Logo dan teks sendiri"
      description="Ganti logo, judul, dan penjelasannya sesuai aplikasimu."
      code={`<AppLoadingPage
  variant="logo"
  logo={<Leaf className="h-14 w-14 text-green-600" />}
  title="Menyiapkan kebunmu"
  description="Mengambil data sensor terbaru."
/>`}
    >
      <Frame>
        <AppLoadingPage
          isFullScreen={false}
          variant="logo"
          logo={<Leaf className="h-14 w-14 text-green-600 dark:text-green-400" />}
          title="Menyiapkan kebunmu"
          description="Mengambil data sensor terbaru."
        />
      </Frame>
    </DocExample>

    <DocExample
      title="4. Dengan kemajuan"
      description={
        <>
          Isi <code>progress</code> jika kemajuannya diketahui, misalnya saat upload atau impor.
        </>
      }
      code={`<AppLoadingPage
  isFullScreen={false}
  variant="dots"
  title="Mengimpor data pelanggan"
  description="Jangan tutup halaman ini."
  progress={progress}
/>`}
    >
      <ProgressDemo />
    </DocExample>

    <DocExample
      title="5. Saat prosesnya lama"
      description="Tunggu 3 detik: pesan dan tombol coba lagi akan muncul, supaya pengguna tidak menunggu tanpa kejelasan."
      code={`<AppLoadingPage
  title="Mengambil laporan"
  slowAfter={3000}
  onRetry={() => refetch()}
/>`}
    >
      <SlowDemo />
    </DocExample>

    <DocExample
      title="6. Titik-titik saja"
      description={
        <>
          Atom <code>BaseLoadingDots</code> bisa dipakai sendiri. Warnanya mengikuti warna teks, dan perlu teks
          pendamping untuk pembaca layar.
        </>
      }
      code={`import BaseLoadingDots from "@/components/shared/atoms/BaseLoadingDots";

<span role="status" className="flex items-center gap-2">
  Menyimpan <BaseLoadingDots size="sm" />
</span>`}
    >
      <div className="flex items-center gap-8">
        <span className="flex items-center gap-2 text-sm">
          Menyimpan <BaseLoadingDots size="sm" />
        </span>
        <BaseLoadingDots className="text-digital-blue-500" />
        <BaseLoadingDots size="lg" className="text-green-600 dark:text-green-400" />
      </div>
    </DocExample>

    <DocPropsTable caption="Props AppLoadingPage" rows={PROPS} />
  </Stack>
);

export default DocMiscLoadingPage;
