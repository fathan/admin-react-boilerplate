import { useState } from "react";
import { Input, Stack } from "@chakra-ui/react";
import { Store } from "lucide-react";

import BaseQrCode from "@/components/shared/atoms/BaseQrCode";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const SIZES = ["xs", "sm", "md", "lg"] as const;

const PROPS_ROWS: DocPropsRow[] = [
  { name: "value", type: "string", defaultValue: "wajib diisi", note: "Teks atau URL yang disimpan di QR." },
  { name: "size", type: '"2xs" sampai "2xl" | "full"', defaultValue: '"lg" (160px)', note: "Ukuran QR di layar." },
  { name: "color", type: "string", defaultValue: '"#000000"', note: "Warna pola dalam format CSS. Harus gelap supaya bisa dipindai." },
  { name: "backgroundColor", type: "string", defaultValue: '"#ffffff"', note: "Warna latar dalam format CSS. Harus terang supaya bisa dipindai." },
  { name: "logo", type: "ReactNode", note: "Logo di tengah QR. Tidak ikut tersimpan di gambar unduhan." },
  { name: "errorCorrection", type: '"L" | "M" | "Q" | "H"', defaultValue: '"M", atau "H" jika ada logo', note: "Bagian yang boleh rusak atau tertutup: 7%, 15%, 25%, 30%. Makin tinggi, makin sedikit data yang muat." },
  { name: "downloadFileName", type: "string", note: "Jika diisi, tombol unduh tampil. Ekstensinya menentukan format: .png, .jpg, atau .svg." },
  { name: "downloadLabel", type: "string", defaultValue: '"Unduh QR"', note: "Teks tombol unduh." },
  { name: "ariaLabel", type: "string", defaultValue: '"QR code"', note: "Nama gambar untuk pembaca layar." },
];

const DocMiscQrCode = () => {
  const [value, setValue] = useState("https://github.com/fathan/admin-react-boilerplate");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Generator"
        description={
          <>
            <code>BaseQrCode</code> mengubah teks atau URL menjadi QR. Ubah isinya, dan QR langsung diperbarui.
          </>
        }
        code={`import BaseQrCode from "@/components/shared/atoms/BaseQrCode";

const [value, setValue] = useState("https://contoh.com");

<Input value={value} onChange={(event) => setValue(event.target.value)} />
<BaseQrCode value={value} downloadFileName="qr-code.png" />`}
      >
        <div className="max-w-md">
          <UIFormField label="Teks atau URL">
            <Input value={value} onChange={(event) => setValue(event.target.value)} />
          </UIFormField>
          <BaseQrCode value={value} downloadFileName="qr-code.png" ariaLabel="QR code dari teks di atas" />
        </div>
      </DocExample>

      <DocExample
        title="2. Ukuran"
        description={
          <>
            Atur <code>size</code>. Makin panjang isinya, makin rapat polanya, jadi pakai ukuran yang lebih besar.
          </>
        }
        code={`<BaseQrCode value="https://contoh.com" size="sm" />`}
      >
        <div className="flex flex-wrap items-end gap-4">
          {SIZES.map((size) => (
            <BaseQrCode key={size} value="https://contoh.com" size={size} ariaLabel={`QR ukuran ${size}`} />
          ))}
        </div>
      </DocExample>

      <DocExample
        title="3. Logo dan warna"
        description={
          <>
            <code>logo</code> menutupi bagian tengah QR, jadi koreksi kesalahan otomatis dinaikkan ke <code>H</code>.
            Warna pola harus jauh lebih gelap dari latarnya.
          </>
        }
        code={`<BaseQrCode value="https://contoh.com" logo={<Store />} downloadFileName="toko.png" />
<BaseQrCode value="https://contoh.com" color="#1d4ed8" backgroundColor="#eff6ff" />`}
      >
        <div className="flex flex-wrap gap-4">
          <BaseQrCode
            value="https://contoh.com"
            logo={<Store color="#1d4ed8" />}
            downloadFileName="toko.png"
            ariaLabel="QR dengan logo"
          />
          <BaseQrCode
            value="https://contoh.com"
            color="#1d4ed8"
            backgroundColor="#eff6ff"
            ariaLabel="QR berwarna biru"
          />
        </div>
      </DocExample>

      <DocExample
        title="4. Unduh"
        description={
          <>
            Format mengikuti ekstensi <code>downloadFileName</code>. Pilih <code>.svg</code> untuk dicetak karena tetap
            tajam di semua ukuran.
          </>
        }
        code={`<BaseQrCode value="TIKET-00123" downloadFileName="tiket-00123.svg" downloadLabel="Unduh SVG" />`}
      >
        <BaseQrCode value="TIKET-00123" downloadFileName="tiket-00123.svg" downloadLabel="Unduh SVG" ariaLabel="QR tiket" />
      </DocExample>

      <DocExample
        title="5. Parameter"
        description="Semua props BaseQrCode."
        code={`// QR untuk kontak WhatsApp
<BaseQrCode value="https://wa.me/6281234567890" ariaLabel="QR WhatsApp toko" />`}
      >
        <DocPropsTable caption="Props BaseQrCode" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>QR dibuat di browser, jadi isinya tidak dikirim ke layanan lain.</li>
          <li>
            Batas isi: 2.953 byte (<code>L</code>), 2.331 (<code>M</code>), 1.663 (<code>Q</code>), dan 1.273 (
            <code>H</code>). Jika terlalu panjang, pesan error ditampilkan.
          </li>
          <li>Siapa pun yang memindai bisa membaca isinya, jadi jangan simpan password atau token di dalamnya.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscQrCode;
