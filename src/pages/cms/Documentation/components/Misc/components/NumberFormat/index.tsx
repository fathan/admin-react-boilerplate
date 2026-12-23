import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseNumberFormat from "@/components/shared/atoms/BaseNumberFormat";
import { formatFileSize, formatNumber, toTerbilang } from "@/components/shared/atoms/BaseNumberFormat/utils";
import BaseRupiahInput from "@/components/shared/atoms/BaseRupiahInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS_ROWS: DocPropsRow[] = [
  { name: "value", type: "number | string | null", defaultValue: "wajib diisi", note: 'Angka, atau string angka dari API seperti "1500000.00".' },
  { name: "type", type: '"number" | "currency" | "percent" | "fileSize" | "terbilang"', defaultValue: '"number"', note: "Jenis tampilan." },
  { name: "currency", type: "string", defaultValue: '"IDR"', note: "Kode mata uang ISO 4217, mis. USD, EUR, JPY." },
  { name: "compact", type: "boolean", defaultValue: "false", note: 'Tulis ringkas, mis. "Rp 1,5 jt". Nilai lengkap tampil di tooltip.' },
  { name: "locale", type: "string", defaultValue: "bahasa aplikasi", note: "Kode bahasa BCP 47. Jika kosong, mengikuti i18next lalu id." },
  { name: "minimumFractionDigits", type: "number", note: "Jumlah desimal minimal." },
  { name: "maximumFractionDigits", type: "number", defaultValue: "2 / 1", note: "Jumlah desimal maksimal. 2 untuk angka, 1 untuk persen, ringkas, dan ukuran file; Rupiah 0." },
  { name: "showSign", type: "boolean", defaultValue: "false", note: 'Tanda "+" untuk nilai positif.' },
  { name: "fromFraction", type: "boolean", defaultValue: "false", note: "Untuk persen: nilai berupa pecahan (0,125 = 12,5%)." },
  { name: "fileSizeBase", type: "1000 | 1024", defaultValue: "1024", note: "Untuk ukuran file: KB = 1024 atau 1000 byte." },
  { name: "terbilangUnit", type: "string", note: 'Satuan di belakang terbilang, mis. "rupiah".' },
  { name: "terbilangCase", type: '"lower" | "sentence" | "title" | "upper"', defaultValue: '"lower"', note: "Huruf terbilang." },
  { name: "trend", type: "boolean", defaultValue: "false", note: "Hijau dan panah naik untuk positif, merah dan panah turun untuk negatif." },
  { name: "trendInverted", type: "boolean", defaultValue: "false", note: "Untuk metrik yang lebih baik saat turun, mis. biaya." },
  { name: "animate", type: "boolean | number", defaultValue: "false", note: "Angka bergerak menuju nilainya. true = 800 ms, atau isi milidetik." },
  { name: "prefix / suffix", type: "ReactNode", note: 'Isi di depan atau belakang angka, mis. "/bulan".' },
  { name: "fallback", type: "ReactNode", defaultValue: '"-"', note: "Isi saat nilai kosong atau bukan angka." },
  { name: "showTooltip", type: "boolean", defaultValue: "otomatis", note: "Tooltip nilai lengkap. Default aktif untuk ringkas dan ukuran file." },
  { name: "lainnya", type: "TextProps", note: "Props Text Chakra, mis. fontSize, fontWeight, dan color." },
];

const FILES = [
  { name: "logo.svg", size: 845 },
  { name: "laporan-q4.pdf", size: 2_516_582 },
  { name: "video-produk.mp4", size: 734_003_200 },
  { name: "backup-database.sql.gz", size: 5_368_709_120 },
];

const KPIS = [
  { label: "Pendapatan", value: 128_400_000, change: 12.5, type: "currency" as const },
  { label: "Pesanan", value: 1_284, change: -3.4, type: "number" as const },
  { label: "Biaya iklan", value: 8_250_000, change: -8.1, type: "currency" as const, inverted: true },
];

const randomRevenue = () => Math.round(Math.random() * 500_000_000);

const DocMiscNumberFormat = () => {
  const [amount, setAmount] = useState<number | null>(1_500_000);
  const [revenue, setRevenue] = useState(128_400_000);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Angka dan mata uang"
        description={
          <>
            <code>BaseNumberFormat</code> menampilkan angka sesuai bahasa: titik untuk ribuan dan koma untuk desimal
            dalam bahasa Indonesia. <code>type="currency"</code> menampilkan Rupiah tanpa sen. String angka dari API
            juga diterima.
          </>
        }
        code={`import BaseNumberFormat from "@/components/shared/atoms/BaseNumberFormat";

<BaseNumberFormat value={1234567.891} />                  // 1.234.567,89
<BaseNumberFormat value={1500000} type="currency" />      // Rp 1.500.000
<BaseNumberFormat value="2500000.00" type="currency" />   // Rp 2.500.000
<BaseNumberFormat value={99000} type="currency" suffix="/bulan" />
<BaseNumberFormat value={null} fallback="Belum ada data" />`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            <BaseNumberFormat value={1234567.891} />
          </li>
          <li>
            <BaseNumberFormat value={1500000} type="currency" />
          </li>
          <li>
            <BaseNumberFormat value="2500000.00" type="currency" />
          </li>
          <li>
            <BaseNumberFormat value={99000} type="currency" suffix="/bulan" />
          </li>
          <li>
            <BaseNumberFormat value={null} fallback="Belum ada data" color="fg.muted" />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="2. Ringkas"
        description={
          <>
            <code>compact</code> menyingkat angka besar menjadi rb, jt, M, atau T. Nilai lengkap muncul di tooltip saat
            di-hover atau di-focus.
          </>
        }
        code={`<BaseNumberFormat value={12500} compact />                       // 12,5 rb
<BaseNumberFormat value={1500000} type="currency" compact />     // Rp 1,5 jt
<BaseNumberFormat value={1250000000} type="currency" compact />  // Rp 1,3 M
<BaseNumberFormat value={1250000} compact locale="en" />         // 1.3M`}
      >
        <div className="flex flex-wrap gap-6 text-lg font-semibold">
          <BaseNumberFormat value={12500} compact />
          <BaseNumberFormat value={1500000} type="currency" compact />
          <BaseNumberFormat value={1250000000} type="currency" compact />
          <BaseNumberFormat value={3_400_000_000_000} type="currency" compact />
          <BaseNumberFormat value={1250000} compact locale="en" />
        </div>
      </DocExample>

      <DocExample
        title="3. Persen dan tren"
        description={
          <>
            <code>type="percent"</code> menerima nilai dalam persen (12,5) atau pecahan dengan <code>fromFraction</code>{" "}
            (0,125). <code>trend</code> memberi warna dan panah. <code>trendInverted</code> untuk metrik yang lebih
            baik saat turun, mis. biaya.
          </>
        }
        code={`<BaseNumberFormat value={12.5} type="percent" showSign trend />            // ↗ +12,5%
<BaseNumberFormat value={-3.4} type="percent" trend />                     // ↘ -3,4%
<BaseNumberFormat value={-8.1} type="percent" trend trendInverted />       // turun = hijau
<BaseNumberFormat value={0.125} type="percent" fromFraction />            // 12,5%`}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {KPIS.map((kpi) => (
            <div key={kpi.label} className="rounded-lg border p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">{kpi.label}</p>
              <BaseNumberFormat value={kpi.value} type={kpi.type} compact fontSize="xl" fontWeight="bold" />
              <div className="text-xs">
                <BaseNumberFormat
                  value={kpi.change}
                  type="percent"
                  showSign
                  trend
                  trendInverted={kpi.inverted}
                  fontWeight="medium"
                />{" "}
                <span className="text-gray-500 dark:text-gray-400">dibanding bulan lalu</span>
              </div>
            </div>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="4. Ukuran file"
        description={
          <>
            <code>type="fileSize"</code> mengubah byte menjadi B, KB, MB, GB, atau TB. Jumlah byte lengkap ada di
            tooltip. <code>fileSizeBase={"{1000}"}</code> untuk satuan desimal.
          </>
        }
        code={`<BaseNumberFormat value={file.size} type="fileSize" />   // 2,4 MB`}
      >
        <ul className="divide-y rounded-lg border text-sm">
          {FILES.map((file) => (
            <li key={file.name} className="flex justify-between gap-4 px-3 py-2">
              <span>{file.name}</span>
              <BaseNumberFormat value={file.size} type="fileSize" color="fg.muted" />
            </li>
          ))}
        </ul>
      </DocExample>

      <DocExample
        title="5. Terbilang"
        description={
          <>
            <code>type="terbilang"</code> menulis angka dalam kata bahasa Indonesia, mis. untuk kwitansi.{" "}
            <code>terbilangUnit</code> menambah satuan, dan <code>terbilangCase</code> mengatur huruf. Coba ketik
            nominal di bawah.
          </>
        }
        code={`<BaseNumberFormat
  value={amount}
  type="terbilang"
  terbilangUnit="rupiah"
  terbilangCase="title"
/>  // Satu Juta Lima Ratus Ribu Rupiah`}
      >
        <div className="flex max-w-md flex-col gap-3">
          <BaseRupiahInput label="Nominal kwitansi" value={amount} onChange={setAmount} />
          <div className="rounded-lg border border-dashed p-3 text-sm">
            <p className="text-xs text-gray-500 dark:text-gray-400">Terbilang</p>
            <BaseNumberFormat
              value={amount}
              type="terbilang"
              terbilangUnit="rupiah"
              terbilangCase="title"
              fallback="Isi nominal terlebih dahulu"
              fontStyle="italic"
            />
          </div>
        </div>
      </DocExample>

      <DocExample
        title="6. Animasi"
        description={
          <>
            <code>animate</code> menggerakkan angka dari 0 saat pertama tampil, lalu dari nilai sebelumnya saat nilai
            berubah. Pembaca layar langsung mendengar nilai akhir, dan animasi dilewati jika pengguna memilih "kurangi
            gerakan".
          </>
        }
        code={`<BaseNumberFormat value={revenue} type="currency" animate />
<BaseNumberFormat value={revenue} type="currency" compact animate={1500} />`}
      >
        <div className="flex flex-wrap items-center gap-6">
          <BaseNumberFormat value={revenue} type="currency" animate fontSize="2xl" fontWeight="bold" />
          <BaseNumberFormat value={revenue} type="currency" compact animate={1500} fontSize="2xl" fontWeight="bold" />
          <BaseButton size="sm" variant="outline" onClick={() => setRevenue(randomRevenue())}>
            Ganti nilai
          </BaseButton>
        </div>
      </DocExample>

      <DocExample
        title="7. Bahasa dan mata uang lain"
        description={
          <>
            Tanpa <code>locale</code>, format mengikuti bahasa aplikasi. <code>currency</code> menerima kode ISO 4217
            apa pun.
          </>
        }
        code={`<BaseNumberFormat value={1234.5} type="currency" currency="USD" locale="en" />  // $1,234.50
<BaseNumberFormat value={1234.5} type="currency" currency="EUR" locale="de" />  // 1.234,50 €
<BaseNumberFormat value={1234.5} type="currency" currency="JPY" locale="ja" />  // ￥1,235`}
      >
        <ul className="space-y-1 text-sm">
          <li>
            Ikut bahasa aplikasi: <BaseNumberFormat value={1234567.89} />
          </li>
          <li>
            USD (en): <BaseNumberFormat value={1234.5} type="currency" currency="USD" locale="en" />
          </li>
          <li>
            EUR (de): <BaseNumberFormat value={1234.5} type="currency" currency="EUR" locale="de" />
          </li>
          <li>
            JPY (ja): <BaseNumberFormat value={1234.5} type="currency" currency="JPY" locale="ja" />
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="8. Fungsi"
        description={
          <>
            Fungsi yang sama bisa dipakai di luar komponen, mis. untuk ekspor CSV, label grafik, atau pesan toast.
          </>
        }
        code={`import { formatNumber, formatFileSize, toTerbilang } from "@/components/shared/atoms/BaseNumberFormat/utils";

formatNumber(1500000, { type: "currency" });                // "Rp 1.500.000"
formatNumber(1500000, { type: "currency", compact: true }); // "Rp 1,5 jt"
formatNumber(12.5, { type: "percent", showSign: true });    // "+12,5%"
formatFileSize(2516582);                                    // "2,4 MB"
toTerbilang(1500000, { unit: "rupiah" });                   // "satu juta lima ratus ribu rupiah"`}
      >
        <ul className="space-y-1 font-mono text-xs">
          <li>{formatNumber(1500000, { type: "currency" })}</li>
          <li>{formatNumber(1500000, { type: "currency", compact: true })}</li>
          <li>{formatNumber(12.5, { type: "percent", showSign: true })}</li>
          <li>{formatFileSize(2516582)}</li>
          <li>{toTerbilang(1500000, { unit: "rupiah" })}</li>
        </ul>
      </DocExample>

      <DocExample
        title="9. Parameter"
        description="Semua props BaseNumberFormat. Opsi format yang sama berlaku untuk formatNumber."
        code={`<BaseNumberFormat
  value={stats.revenue}
  type="currency"
  compact
  animate
  fontSize="2xl"
  fontWeight="bold"
/>`}
      >
        <DocPropsTable caption="Props BaseNumberFormat" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>String berformat seperti "1.500.000" tidak dibaca sebagai angka; kirim angka asli dari API.</li>
          <li>
            Terbilang tepat sampai sekitar 9 kuadriliun (batas angka JavaScript). Di atasnya <code>fallback</code>{" "}
            yang tampil.
          </li>
          <li>Rupiah ditampilkan tanpa sen. Isi maximumFractionDigits jika perlu desimal.</li>
          <li>
            <code>formatRupiah</code> dari BaseRupiahInput tetap ada; <code>formatNumber</code> adalah versi yang
            lebih lengkap.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscNumberFormat;
