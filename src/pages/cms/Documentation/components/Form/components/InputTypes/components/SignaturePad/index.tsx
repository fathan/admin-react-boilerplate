import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseSignaturePad from "@/components/shared/atoms/BaseSignaturePad";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "onChange", type: "(dataUrl: string | null) => void", note: "Dipanggil setelah goresan selesai, diurungkan, atau dihapus. null berarti kosong." },
  { name: "label", type: "string", defaultValue: '"Tanda tangan"', note: "Judul, sekaligus nama area untuk pembaca layar." },
  { name: "error", type: "string", note: "Pesan error, mis. dari validasi form." },
  { name: "helperText", type: "string", note: "Keterangan di bawah area. Diganti pesan error jika ada." },
  { name: "imageType", type: '"image/png" | "image/svg+xml"', defaultValue: '"image/png"', note: "Format gambar. Keduanya berlatar transparan." },
  { name: "penColor", type: "string", defaultValue: '"#111827"', note: "Warna tinta. CSS variable tidak didukung." },
  { name: "penSize", type: "number", defaultValue: "3", note: "Tebal goresan." },
  { name: "height", type: "number", defaultValue: "180", note: "Tinggi area dalam px." },
  { name: "required, disabled", type: "boolean", defaultValue: "false", note: "required hanya memberi tanda. Cek nilai null saat submit." },
];

const DocInputSignaturePad = () => {
  const [signature, setSignature] = useState<string | null>(null);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseSignaturePad</code> menerima mouse, jari, dan stylus. Hasilnya data URL gambar yang bisa langsung
            ditampilkan atau dikirim ke API.
          </>
        }
        code={`import BaseSignaturePad from "@/components/shared/atoms/BaseSignaturePad";

const [signature, setSignature] = useState<string | null>(null);

<BaseSignaturePad onChange={setSignature} helperText="Pakai mouse, jari, atau stylus" />

{signature && <img src={signature} alt="Hasil tanda tangan" />}`}
      >
        <div className="grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
          <BaseSignaturePad onChange={setSignature} helperText="Pakai mouse, jari, atau stylus" />
          <div className="flex flex-col gap-2">
            <span className="flex min-h-8 items-center text-sm font-medium">Hasil</span>
            <div className="flex h-[180px] items-center justify-center rounded-md border border-solid border-gray-300 bg-white text-sm text-gray-500">
              {signature ? <img src={signature} alt="Hasil tanda tangan" className="max-h-full max-w-full" /> : "Belum ada"}
            </div>
          </div>
        </div>
      </DocExample>

      <DocExample
        title="2. Dengan react-hook-form"
        description={
          <>
            Hubungkan lewat <code>Controller</code>. Karena nilai kosong adalah <code>null</code>, validasinya cukup{" "}
            <code>required</code>.
          </>
        }
        code={`<Controller
  name="signature"
  control={control}
  rules={{ required: "Tanda tangan wajib diisi" }}
  render={({ field, fieldState }) => (
    <BaseSignaturePad required onChange={field.onChange} error={fieldState.error?.message} />
  )}
/>`}
      >
        <div className="max-w-md">
          <BaseSignaturePad required error="Tanda tangan wajib diisi" />
        </div>
      </DocExample>

      <DocExample
        title="3. Warna, tebal, dan disabled"
        description="Tinta dan ukuran area bisa disesuaikan."
        code={`<BaseSignaturePad label="Paraf" penColor="#1d4ed8" penSize={5} height={120} />
<BaseSignaturePad label="Terkunci" height={120} disabled />`}
      >
        <div className="grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
          <BaseSignaturePad label="Paraf" penColor="#1d4ed8" penSize={5} height={120} />
          <BaseSignaturePad label="Terkunci" height={120} disabled />
        </div>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Untuk mengosongkan area dari luar, mis. setelah submit, ganti key komponennya."
        code={`<BaseSignaturePad key={formVersion} onChange={setSignature} />`}
      >
        <DocPropsTable caption="BaseSignaturePad" rows={PROPS} />
      </DocExample>
    </Stack>
  );
};

export default DocInputSignaturePad;
