import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import AppChart, { type AppChartPoint } from "@/components/shared/organisms/AppChart";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"];
const YEARLY_SERIES = [
  { name: "2025", values: [40, 55, 38, 62, 58, 70] },
  { name: "2026", values: [48, 60, 52, 70, 75, 82] },
];
const CHANNELS = [
  { label: "Online", value: 540 },
  { label: "Toko", value: 310 },
  { label: "Partner", value: 150 },
];

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  notation: "compact",
  maximumFractionDigits: 1,
});
const formatRupiah = (value: number) => rupiah.format(value);

const PROPS_ROWS: DocPropsRow[] = [
  { name: "type", type: '"line" | "area" | "bar" | "radar" | "pie" | "doughnut" | "polarArea"', defaultValue: "wajib diisi", note: "Jenis grafik." },
  { name: "labels", type: "string[]", note: "Label kategori. Wajib untuk line, area, bar, dan radar." },
  { name: "series", type: "AppChartSeries[]", note: "Satu atau lebih deret nilai. Wajib untuk line, area, bar, dan radar." },
  { name: "data", type: "{ label, value, color? }[]", note: "Irisan grafik. Wajib untuk pie, doughnut, dan polarArea." },
  { name: "isStacked", type: "boolean", defaultValue: "false", note: "Tumpuk semua series. Untuk line, area, dan bar." },
  { name: "isHorizontal", type: "boolean", defaultValue: "false", note: "Batang mendatar." },
  { name: "isSmooth", type: "boolean", defaultValue: "false", note: "Garis melengkung." },
  { name: "height", type: "number", defaultValue: "280", note: "Tinggi dalam piksel. Lebar mengikuti kontainer." },
  { name: "title", type: "string", note: "Judul di atas grafik." },
  { name: "showLegend", type: "boolean", defaultValue: "true", note: "Tampilkan legenda. Klik legenda menyembunyikan series." },
  { name: "legendPosition", type: '"top" | "right" | "bottom" | "left"', defaultValue: '"bottom"', note: "Posisi legenda." },
  { name: "showGrid", type: "boolean", defaultValue: "true", note: "Tampilkan garis bantu." },
  { name: "formatValue", type: "(value: number) => string", note: "Format angka di sumbu dan tooltip." },
  { name: "onPointClick", type: "({ label, seriesName, value }) => void", note: "Dipanggil saat titik, batang, atau irisan diklik." },
  { name: "options", type: "ChartOptions", note: "Opsi asli Chart.js, digabung dengan opsi bawaan." },
  { name: "ariaLabel", type: "string", defaultValue: '"Grafik"', note: "Nama grafik untuk pembaca layar." },
  { name: "className", type: "string", note: "Class tambahan." },
];

const SERIES_ROWS: DocPropsRow[] = [
  { name: "name", type: "string", defaultValue: "wajib diisi", note: "Nama di legenda dan tooltip." },
  { name: "values", type: "number[]", defaultValue: "wajib diisi", note: "Nilai per label, urutannya mengikuti labels." },
  { name: "color", type: "string", defaultValue: "dari palet", note: "Warna CSS, mis. #ef4444." },
  { name: "type", type: '"line" | "bar"', note: "Jenis khusus untuk series ini, untuk grafik kombinasi." },
];

const DocPanelChart = () => {
  const [point, setPoint] = useState<AppChartPoint | null>(null);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Line dan area"
        description={
          <>
            <code>AppChart</code> memakai{" "}
            <a href="https://www.chartjs.org/" target="_blank" rel="noreferrer" className="text-primary-600 dark:text-primary-400 underline">
              Chart.js
            </a>
            . Arahkan kursor untuk melihat tooltip, dan klik legenda untuk menyembunyikan satu series.
          </>
        }
        code={`import AppChart from "@/components/shared/organisms/AppChart";

<AppChart
  type="line"
  labels={["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"]}
  series={[
    { name: "2025", values: [40, 55, 38, 62, 58, 70] },
    { name: "2026", values: [48, 60, 52, 70, 75, 82] },
  ]}
  ariaLabel="Penjualan per bulan"
/>

<AppChart type="area" labels={labels} series={series} isSmooth />`}
      >
        <AppChart type="line" labels={MONTHS} series={YEARLY_SERIES} ariaLabel="Penjualan per bulan" />
        <AppChart type="area" labels={MONTHS} series={YEARLY_SERIES} isSmooth ariaLabel="Penjualan per bulan, area" />
      </DocExample>

      <DocExample
        title="2. Bar"
        description={
          <>
            <code>isStacked</code> menumpuk series, dan <code>isHorizontal</code> membuat batang mendatar.
          </>
        }
        code={`<AppChart type="bar" labels={labels} series={series} />
<AppChart type="bar" labels={labels} series={series} isStacked />
<AppChart type="bar" labels={labels} series={series} isHorizontal />`}
      >
        <AppChart type="bar" labels={MONTHS} series={YEARLY_SERIES} ariaLabel="Perbandingan 2025 dan 2026" />
        <div className="grid gap-6 xl:grid-cols-2">
          <AppChart type="bar" labels={MONTHS} series={YEARLY_SERIES} isStacked ariaLabel="Batang bertumpuk" />
          <AppChart type="bar" labels={MONTHS} series={YEARLY_SERIES} isHorizontal ariaLabel="Batang mendatar" />
        </div>
      </DocExample>

      <DocExample
        title="3. Pie, doughnut, dan polar area"
        description={
          <>
            Isi <code>data</code> dengan irisannya. Legenda dan tooltip pie serta doughnut menampilkan persentase.
          </>
        }
        code={`<AppChart
  type="doughnut"
  data={[
    { label: "Online", value: 540 },
    { label: "Toko", value: 310 },
    { label: "Partner", value: 150 },
  ]}
/>`}
      >
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AppChart type="pie" data={CHANNELS} title="Pie" ariaLabel="Penjualan per kanal, pie" />
          <AppChart type="doughnut" data={CHANNELS} title="Doughnut" ariaLabel="Penjualan per kanal, doughnut" />
          <AppChart type="polarArea" data={CHANNELS} title="Polar area" ariaLabel="Penjualan per kanal, polar area" />
        </div>
      </DocExample>

      <DocExample
        title="4. Radar dan kombinasi"
        description={
          <>
            Radar membandingkan beberapa aspek sekaligus. Isi <code>type</code> di salah satu series untuk menggabungkan
            batang dan garis.
          </>
        }
        code={`<AppChart type="radar" labels={["Kualitas", "Harga", "Layanan", "Kecepatan", "Desain"]} series={series} />

<AppChart
  type="bar"
  labels={labels}
  series={[
    { name: "Penjualan", values: [48, 60, 52, 70, 75, 82] },
    { name: "Target", values: [50, 55, 60, 65, 70, 75], type: "line", color: "#ef4444" },
  ]}
/>`}
      >
        <div className="grid gap-6 xl:grid-cols-2">
          <AppChart
            type="radar"
            labels={["Kualitas", "Harga", "Layanan", "Kecepatan", "Desain"]}
            series={[
              { name: "Produk A", values: [8, 6, 7, 9, 7] },
              { name: "Produk B", values: [6, 9, 8, 6, 5] },
            ]}
            ariaLabel="Perbandingan produk"
          />
          <AppChart
            type="bar"
            labels={MONTHS}
            series={[
              { name: "Penjualan", values: [48, 60, 52, 70, 75, 82] },
              { name: "Target", values: [50, 55, 60, 65, 70, 75], type: "line", color: "#ef4444" },
            ]}
            ariaLabel="Penjualan dan target"
          />
        </div>
      </DocExample>

      <DocExample
        title="5. Format angka dan klik"
        description={
          <>
            <code>formatValue</code> mengubah angka di sumbu dan tooltip. <code>onPointClick</code> membawa data yang
            diklik, mis. untuk membuka halaman rincian.
          </>
        }
        code={`const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  notation: "compact",
  maximumFractionDigits: 1,
});

<AppChart
  type="bar"
  labels={labels}
  series={[{ name: "Pendapatan", values: [12000000, 18500000, 15250000] }]}
  formatValue={(value) => rupiah.format(value)}
  onPointClick={({ label, value }) => openDetail(label, value)}
/>`}
      >
        <AppChart
          type="bar"
          labels={["Jan", "Feb", "Mar"]}
          series={[{ name: "Pendapatan", values: [12_000_000, 18_500_000, 15_250_000], color: "#10b981" }]}
          formatValue={formatRupiah}
          onPointClick={setPoint}
          ariaLabel="Pendapatan per bulan"
        />
        <Text fontSize="sm" color="fg.muted">
          {point ? `${point.seriesName}, ${point.label}: ${formatRupiah(point.value)}` : "Klik salah satu batang"}
        </Text>
      </DocExample>

      <DocExample
        title="6. Parameter"
        description="Semua props AppChart dan isi satu series."
        code={`// Opsi Chart.js lain lewat options, mis. batas sumbu Y
<AppChart type="line" labels={labels} series={series} options={{ scales: { y: { max: 100 } } }} />`}
      >
        <DocPropsTable caption="Props AppChart" rows={PROPS_ROWS} />
        <DocPropsTable caption="AppChartSeries" rows={SERIES_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Warna teks dan garis mengikuti mode terang/gelap.</li>
          <li>
            Isi grafik tidak terbaca oleh pembaca layar. Beri <code>ariaLabel</code> yang jelas, dan tampilkan angka
            penting di teks atau tabel.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelChart;
