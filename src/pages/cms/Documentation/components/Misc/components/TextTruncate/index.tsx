import { Stack } from "@chakra-ui/react";

import BaseTextTruncate from "@/components/shared/atoms/BaseTextTruncate";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const LONG_TEXT =
  "Laporan ini merangkum penjualan seluruh cabang selama triwulan keempat. Penjualan naik terutama di kota besar, sedangkan cabang baru masih menyesuaikan stok. Tim gudang meminta tambahan ruang sebelum musim liburan, dan tim pemasaran mengusulkan promo khusus untuk pelanggan lama. Rincian per cabang tersedia di lampiran.";
const FILE_NAME = "laporan-penjualan-seluruh-cabang-triwulan-keempat-2026-revisi-final.xlsx";

const PROPS_ROWS: DocPropsRow[] = [
  { name: "children", type: "ReactNode", defaultValue: "wajib diisi", note: "Teks yang ditampilkan." },
  { name: "lines", type: "number", defaultValue: "1", note: "Jumlah baris sebelum dipotong." },
  { name: "isExpandable", type: "boolean", defaultValue: "false", note: "Tampilkan tombol buka/tutup jika teks terpotong." },
  { name: "showTooltip", type: "boolean", defaultValue: "true", note: "Tampilkan teks lengkap di tooltip jika terpotong. Tidak berlaku saat isExpandable." },
  { name: "moreText", type: "string", defaultValue: '"Selengkapnya"', note: "Teks tombol saat tertutup." },
  { name: "lessText", type: "string", defaultValue: '"Lebih sedikit"', note: "Teks tombol saat terbuka." },
  { name: "lainnya", type: "TextProps", note: "Props Text Chakra, mis. fontSize, color, dan as." },
];

const DocMiscTextTruncate = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Satu baris dengan tooltip"
        description={
          <>
            <code>BaseTextTruncate</code> memotong teks yang tidak muat. Arahkan kursor ke teks yang terpotong, atau fokus
            dengan Tab, untuk melihat isinya. Teks yang muat tidak punya tooltip.
          </>
        }
        code={`import BaseTextTruncate from "@/components/shared/atoms/BaseTextTruncate";

<BaseTextTruncate>{fileName}</BaseTextTruncate>`}
      >
        <div className="flex max-w-xs flex-col gap-2 rounded-lg border p-3">
          <BaseTextTruncate>{FILE_NAME}</BaseTextTruncate>
          <BaseTextTruncate>laporan-2026.xlsx</BaseTextTruncate>
        </div>
      </DocExample>

      <DocExample
        title="2. Beberapa baris"
        description={
          <>
            <code>lines</code> menentukan jumlah baris yang tampil.
          </>
        }
        code={`<BaseTextTruncate lines={2}>{text}</BaseTextTruncate>
<BaseTextTruncate lines={3} color="fg.muted" fontSize="sm">{text}</BaseTextTruncate>`}
      >
        <div className="flex max-w-md flex-col gap-4">
          <BaseTextTruncate lines={2}>{LONG_TEXT}</BaseTextTruncate>
          <BaseTextTruncate lines={3} color="fg.muted" fontSize="sm">
            {LONG_TEXT}
          </BaseTextTruncate>
        </div>
      </DocExample>

      <DocExample
        title="3. Bisa dibuka"
        description={
          <>
            <code>isExpandable</code> menambahkan tombol untuk membuka dan menutup teks. Tombolnya hanya muncul jika teks
            terpotong.
          </>
        }
        code={`<BaseTextTruncate lines={2} isExpandable>{text}</BaseTextTruncate>
<BaseTextTruncate lines={2} isExpandable moreText="Read more" lessText="Show less">{text}</BaseTextTruncate>`}
      >
        <div className="flex max-w-md flex-col gap-4">
          <BaseTextTruncate lines={2} isExpandable>
            {LONG_TEXT}
          </BaseTextTruncate>
          <BaseTextTruncate lines={2} isExpandable>
            Teks pendek tidak punya tombol.
          </BaseTextTruncate>
        </div>
      </DocExample>

      <DocExample
        title="4. Parameter"
        description="Semua props BaseTextTruncate."
        code={`<BaseTextTruncate lines={1} showTooltip={false}>{text}</BaseTextTruncate>`}
      >
        <DocPropsTable caption="Props BaseTextTruncate" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Ukurannya dihitung ulang saat lebar kontainer berubah.</li>
          <li>Pembaca layar tetap membaca teks lengkap walaupun tampilannya terpotong.</li>
          <li>
            Di dalam flexbox, beri <code>min-w-0</code> pada induknya supaya teks bisa menyempit.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscTextTruncate;
