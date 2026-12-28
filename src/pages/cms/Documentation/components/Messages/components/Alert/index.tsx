import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { Bell, Users } from "lucide-react";

import BaseAlert from "@/components/shared/atoms/BaseAlert";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const STATUSES = ["info", "success", "warning", "error", "neutral"] as const;
const VARIANTS = ["subtle", "surface", "outline", "solid"] as const;
const SIZES = ["sm", "md", "lg"] as const;

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

const DEFAULT_MESSAGES = {
  info: { title: "Informasi", description: "Ada pembaruan data pada pukul 10.00." },
  success: { title: "Berhasil", description: "Data berhasil disimpan." },
  warning: { title: "Perhatian", description: "Periksa kembali input Anda." },
  error: { title: "Gagal", description: "Data gagal disimpan. Coba lagi." },
  neutral: { title: "Catatan", description: "Ini adalah pesan netral." },
} as const;

/** Alert yang bisa ditutup. Daftar dikelola di state, sehingga onClose benar-benar menghapus alert. */
const DismissibleList = () => {
  const [alerts, setAlerts] = useState(() =>
    STATUSES.slice(0, 3).map((status) => ({ id: status, status })),
  );

  return (
    <Stack gap={3}>
      {alerts.map((alert) => (
        <BaseAlert
          key={alert.id}
          status={alert.status}
          title={DEFAULT_MESSAGES[alert.status].title}
          description={DEFAULT_MESSAGES[alert.status].description}
          closable
          onClose={() => setAlerts((prev) => prev.filter((item) => item.id !== alert.id))}
        />
      ))}
      {alerts.length === 0 && (
        <div className="flex items-center gap-3">
          <Text fontSize="sm" color="fg.muted">Semua alert sudah ditutup.</Text>
          <Button size="xs" variant="outline" onClick={() => setAlerts(STATUSES.slice(0, 3).map((s) => ({ id: s, status: s })))}>
            Tampilkan lagi
          </Button>
        </div>
      )}
    </Stack>
  );
};

/** Contoh nyata: umpan balik setelah aksi simpan */
const SaveFeedback = () => {
  const [result, setResult] = useState<"idle" | "saving" | "success" | "error">("idle");

  const save = (shouldFail: boolean) => {
    setResult("saving");
    window.setTimeout(() => setResult(shouldFail ? "error" : "success"), 800);
  };

  return (
    <Stack gap={3}>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" colorPalette="primary" onClick={() => save(false)} loading={result === "saving"}>
          Simpan (berhasil)
        </Button>
        <Button size="sm" variant="outline" colorPalette="red" onClick={() => save(true)} loading={result === "saving"}>
          Simpan (gagal)
        </Button>
      </div>

      {result === "success" && (
        <BaseAlert status="success" title="Berhasil" description="Perubahan sudah tersimpan." closable onClose={() => setResult("idle")} />
      )}
      {result === "error" && (
        <BaseAlert status="error" title="Gagal menyimpan" description="Periksa koneksi lalu coba lagi." closable onClose={() => setResult("idle")} />
      )}
    </Stack>
  );
};

const DocMessagesAlert = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="Status"
        description={
          <>
            Gunakan <code>status</code> untuk menentukan makna pesan: <code>info</code>, <code>success</code>,{" "}
            <code>warning</code>, <code>error</code>, atau <code>neutral</code>. Ikon dan warna mengikuti status.
          </>
        }
        code={`import BaseAlert from "@/components/shared/atoms/BaseAlert";

<BaseAlert status="info" title="Informasi" description="Ada pembaruan data." />
<BaseAlert status="success" title="Berhasil" description="Data berhasil disimpan." />
<BaseAlert status="warning" title="Perhatian" description="Periksa kembali input." />
<BaseAlert status="error" title="Gagal" description="Data gagal disimpan." />
<BaseAlert status="neutral" title="Catatan" description="Pesan netral." />`}
      >
        <Stack gap={3}>
          {STATUSES.map((status) => (
            <BaseAlert
              key={status}
              status={status}
              title={DEFAULT_MESSAGES[status].title}
              description={DEFAULT_MESSAGES[status].description}
            />
          ))}
        </Stack>
      </DocExample>

      <DocExample
        title="Variant"
        description="Empat gaya tampilan: subtle (default), surface, outline, dan solid."
        code={`<BaseAlert variant="subtle" status="success" title="Berhasil" description="..." />
<BaseAlert variant="surface" status="success" title="Berhasil" description="..." />
<BaseAlert variant="outline" status="success" title="Berhasil" description="..." />
<BaseAlert variant="solid" status="success" title="Berhasil" description="..." />`}
      >
        <Stack gap={3}>
          {VARIANTS.map((variant) => (
            <BaseAlert
              key={variant}
              variant={variant}
              status="success"
              title={`${capitalize(variant)}`}
              description="Data berhasil disimpan."
            />
          ))}
        </Stack>
      </DocExample>

      <DocExample
        title="Size"
        description="Tiga ukuran: sm, md (default), dan lg."
        code={`<BaseAlert size="sm" status="info" title="Kecil" description="..." />
<BaseAlert size="md" status="info" title="Sedang" description="..." />
<BaseAlert size="lg" status="info" title="Besar" description="..." />`}
      >
        <Stack gap={3}>
          {SIZES.map((size) => (
            <BaseAlert
              key={size}
              size={size}
              status="info"
              title={`Ukuran ${size}`}
              description="Ini contoh alert dengan ukuran berbeda."
            />
          ))}
        </Stack>
      </DocExample>

      <DocExample
        title="Color palette"
        description={
          <>
            <code>colorPalette</code> menimpa warna dari <code>status</code>. Jika tidak diisi, warna mengikuti
            status.
          </>
        }
        code={`<BaseAlert status="info" colorPalette="purple" title="Info ungu" description="..." />
<BaseAlert status="success" colorPalette="teal" variant="solid" title="Teal" description="..." />`}
      >
        <Stack gap={3}>
          <BaseAlert status="info" colorPalette="purple" title="Info ungu" description="Warna dari colorPalette." />
          <BaseAlert status="success" colorPalette="teal" variant="solid" title="Teal solid" description="Warna dari colorPalette." />
        </Stack>
      </DocExample>

      <DocExample
        title="Ikon"
        description={
          <>
            Ikon default mengikuti status. Ganti dengan <code>icon</code>, atau sembunyikan dengan{" "}
            <code>showIcon={"{false}"}</code>.
          </>
        }
        code={`import { Users } from "lucide-react";

<BaseAlert status="info" title="Ikon default" description="..." />
<BaseAlert status="info" icon={<Users />} title="Ikon custom" description="..." />
<BaseAlert status="info" showIcon={false} title="Tanpa ikon" description="..." />`}
      >
        <Stack gap={3}>
          <BaseAlert status="info" title="Ikon default" description="Ikon mengikuti status." />
          <BaseAlert status="info" icon={<Users />} variant="subtle" title="Ikon custom" description="Memakai ikon dari Lucide." />
          <BaseAlert status="neutral" icon={<Bell />} variant="surface" title="Ikon custom lain" description="Bisa memakai ikon apa pun." />
          <BaseAlert status="info" showIcon={false} title="Tanpa ikon" description="Ikon disembunyikan." />
        </Stack>
      </DocExample>

      <DocExample
        title="Bisa ditutup"
        description={
          <>
            <code>closable</code> menampilkan tombol X. <code>onClose</code> dipanggil saat tombol ditekan, dan di
            contoh ini alert benar-benar dihapus dari daftar.
          </>
        }
        code={`const [alerts, setAlerts] = useState(["info", "success", "warning"]);

{alerts.map((status) => (
  <BaseAlert
    key={status}
    status={status}
    title="Judul"
    description="Deskripsi"
    closable
    onClose={() => setAlerts((prev) => prev.filter((s) => s !== status))}
  />
))}`}
      >
        <DismissibleList />
      </DocExample>

      <DocExample
        title="Contoh: umpan balik setelah simpan"
        description="Alert muncul setelah aksi selesai. Pesannya bisa ditutup, lalu muncul lagi saat aksi berikutnya."
        code={`const [result, setResult] = useState<"idle" | "saving" | "success" | "error">("idle");

{result === "success" && (
  <BaseAlert status="success" title="Berhasil" description="Perubahan sudah tersimpan."
    closable onClose={() => setResult("idle")} />
)}
{result === "error" && (
  <BaseAlert status="error" title="Gagal menyimpan" description="Periksa koneksi lalu coba lagi."
    closable onClose={() => setResult("idle")} />
)}`}
      >
        <SaveFeedback />
      </DocExample>

      <DocExample
        title="Props"
        description="Ringkasan props BaseAlert. Props lain dari Chakra Alert diteruskan ke komponen."
        code={`interface BaseAlertProps {
  status?: "info" | "success" | "warning" | "error" | "neutral";
  variant?: "subtle" | "surface" | "outline" | "solid";
  size?: "sm" | "md" | "lg";
  colorPalette?: "gray" | "red" | "orange" | "yellow" | "green" | "teal" | "blue" | "cyan" | "purple" | "pink";
  title?: string;
  description?: string;
  showIcon?: boolean;        // default true
  icon?: ReactNode;
  closable?: boolean;        // default false
  onClose?: () => void;
  inline?: boolean;
  asChild?: boolean;
  unstyled?: boolean;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>status</code> default <code>info</code>, <code>variant</code> default <code>subtle</code>.</li>
          <li><code>closable</code> menampilkan tombol tutup dengan <code>aria-label</code> "Tutup alert".</li>
          <li><code>inline</code> membuat alert tampil sebagai elemen sebaris.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMessagesAlert;
