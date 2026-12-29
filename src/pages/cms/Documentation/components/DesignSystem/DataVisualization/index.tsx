import { Stack } from "@chakra-ui/react";
import { useTheme } from "next-themes";

import AppChart, { CHART_PALETTE } from "@/components/shared/organisms/AppChart";
import { useAccentColor } from "@/hooks/shared/useAccentColor";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { ContrastSample } from "../components/ContrastSample";
import { DocLink } from "../components/DocLink";
import { DocList, DocNote } from "../components/DocNote";
import { DocTable } from "../components/DocTable";
import { MAX_CHART_SERIES } from "../guideData";

const CARD = "bg-white dark:bg-dark-surface";
const COLOR_NAMES = ["Biru", "Hijau", "Kuning", "Merah", "Ungu", "Sian", "Merah muda", "Abu-abu"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"];
const THIS_YEAR = [48, 60, 52, 70, 75, 82];
const LAST_YEAR = [40, 55, 38, 62, 58, 70];
const CHANNELS = [
  { label: "Online", value: 540 },
  { label: "Toko", value: 310 },
  { label: "Partner", value: 150 },
  { label: "Telepon", value: 60 },
];

const FORMS = [
  { need: "Satu angka penting", use: <DocLink to="panel/stat-card">UIStatCard</DocLink>, note: "Tidak perlu grafik. Tambahkan perubahannya jika ada." },
  { need: "Perubahan dari waktu ke waktu", use: <code>line, area</code>, note: "Area hanya untuk satu seri, karena yang bertumpuk saling menutupi." },
  { need: "Membandingkan kategori", use: <code>bar</code>, note: "Pakai isHorizontal jika namanya panjang. Urutkan dari yang terbesar." },
  { need: "Bagian dari keseluruhan", use: <code>bar</code>, note: "Lebih mudah dibandingkan daripada pie. Pie paling banyak 5 irisan, tanpa nilai yang mirip." },
  { need: "Bagian yang berubah dari waktu ke waktu", use: <code>bar isStacked</code>, note: "Bagian terpenting di paling bawah, supaya garis dasarnya rata." },
  { need: "Angka persis, atau lebih dari 7 kelompok", use: <DocLink to="table/basic">UITable</DocLink>, note: "Tabel lebih jelas daripada grafik yang penuh." },
  { need: "Data per provinsi", use: <DocLink to="panel/indonesia-map">AppIndonesiaMap</DocLink>, note: "Satu warna, makin gelap makin besar." },
];

const DocDesignSystemDataVisualization = () => {
  const accentColor = useAccentColor();
  const { resolvedTheme } = useTheme();
  // Sama dengan pembanding di Dashboard
  const mutedColor = resolvedTheme === "dark" ? "#7c7c86" : "#85858f";

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Memilih bentuk"
        description={
          <>
            Mulai dari pertanyaan yang ingin dijawab, baru pilih grafiknya. Cara memakai <code>AppChart</code> ada di{" "}
            <DocLink to="panel/chart">Chart</DocLink>.
          </>
        }
        code={`<AppChart
  type="bar"
  isHorizontal
  showLegend={false}
  labels={["Online", "Toko", "Partner", "Telepon"]}
  series={[{ name: "Transaksi", values: [540, 310, 150, 60], color: accentColor }]}
  ariaLabel="Transaksi per kanal, terbanyak Online"
/>`}
      >
        <AppChart
          type="bar"
          isHorizontal
          showLegend={false}
          height={200}
          labels={CHANNELS.map(({ label }) => label)}
          series={[{ name: "Transaksi", values: CHANNELS.map(({ value }) => value), color: accentColor }]}
          ariaLabel="Transaksi per kanal, terbanyak Online"
        />
        <DocTable
          caption="Bentuk menurut kebutuhan"
          headers={["Kebutuhan", "Pakai", "Catatan"]}
          rows={FORMS.map(({ need, use, note }) => ({ key: need, cells: [need, use, note] }))}
        />
      </DocExample>

      <DocExample
        title="2. Satu seri yang ditonjolkan"
        description="Pilihan terbaik untuk kebanyakan grafik di dashboard: warna aksen untuk yang penting, abu-abu untuk pembanding."
        code={`const accentColor = useAccentColor();

<AppChart
  type="line"
  labels={months}
  series={[
    { name: "2026", values: thisYear, color: accentColor },
    { name: "2025", values: lastYear, color: "#85858f", isDashed: true },
  ]}
  ariaLabel="Penjualan 2026 dibanding 2025"
/>`}
      >
        <AppChart
          type="line"
          labels={MONTHS}
          series={[
            { name: "2026", values: THIS_YEAR, color: accentColor },
            { name: "2025", values: LAST_YEAR, color: mutedColor, isDashed: true },
          ]}
          ariaLabel="Penjualan 2026 dibanding 2025"
        />
        <DocNote>
          <code>useAccentColor</code> diperlukan karena grafik digambar di canvas, yang tidak mengenal kelas Tailwind.
        </DocNote>
      </DocExample>

      <DocExample
        title="3. Urutan warna"
        description={
          <>
            Tanpa <code>color</code>, seri memakai <code>CHART_PALETTE</code> sesuai urutannya. Palet ini tidak mengikuti
            warna aksen maupun mode gelap.
          </>
        }
        code={`import { CHART_PALETTE } from "@/components/shared/organisms/AppChart";

// Warna mengikuti datanya, bukan urutannya, supaya tidak berubah saat difilter
const CHANNEL_COLORS = {
  online: CHART_PALETTE[0],
  store: CHART_PALETTE[1],
};`}
      >
        <DocTable
          caption="Kontras dengan latar kartu, diukur dengan tampilan sekarang"
          headers={["Urutan", "Nama", "Nilai", "Rasio (min. 3)"]}
          rows={CHART_PALETTE.map((color, index) => ({
            key: color,
            cells: [
              index + 1,
              COLOR_NAMES[index],
              <code>{color}</code>,
              <ContrastSample className={CARD} color={color} min={3} />,
            ],
          }))}
        />
        <DocList
          items={[
            "Hijau, kuning, dan sian kurang kontras di latar putih. Tulis juga angkanya, atau sediakan tabel.",
            `Paling banyak ${MAX_CHART_SERIES} seri. Warna kedelapan, abu-abu, sulit dibedakan dari merah muda oleh pembaca buta warna, dan warna kesembilan mengulang dari biru.`,
            "Lebih dari 4 seri biasanya sudah sulit dibaca. Gabungkan yang kecil menjadi Lainnya, atau pisahkan menjadi beberapa grafik.",
            "Warna keempat sama merahnya dengan status galat. Beri warna sendiri jika serinya bukan hal buruk.",
          ]}
        />
      </DocExample>

      <DocExample
        title="4. Sumbu, angka, dan legenda"
        description="Grafik harus terbaca tanpa mengarahkan kursor."
        code={`const formatRupiah = (value: number) =>
  formatNumber(value, { type: "currency", compact: true });

<AppChart type="bar" labels={labels} series={series} formatValue={formatRupiah} />`}
      >
        <DocList
          items={[
            "Sumbu nilai grafik batang selalu mulai dari 0. Memotongnya membuat selisih kecil terlihat besar.",
            "Jangan memakai dua sumbu nilai dalam satu grafik. Buat dua grafik yang berdampingan.",
            <>Ringkas angka besar lewat <code>formatValue</code>. Lihat <DocLink to="design-system/content">Content &amp; Format</DocLink>.</>,
            <>Satu seri tidak butuh legenda: isi <code>showLegend=&#123;false&#125;</code>, dan sebutkan datanya di judul.</>,
            "Judul menyebut data dan satuannya, mis. Pengunjung per hari.",
          ]}
        />
      </DocExample>

      <DocExample
        title="5. Aksesibilitas"
        description="Grafik di canvas hanya terbaca sebagai satu gambar oleh pembaca layar."
        code={`<AppChart type="line" labels={labels} series={series} ariaLabel="Pengunjung per hari, 30 hari terakhir" />`}
      >
        <DocList
          items={[
            <>Isi <code>ariaLabel</code> dengan data dan kesimpulannya. Bawaannya hanya &quot;Grafik&quot;.</>,
            <>Sediakan datanya sebagai tabel. Contohnya tombol di grafik pengunjung: <code>src/pages/cms/Dashboard/components/VisitorsChart.tsx</code>.</>,
            <>Bedakan seri dengan cara lain selain warna, mis. <code>isDashed</code>.</>,
            "Animasi otomatis mati jika pengguna memilih gerakan yang dikurangi, dan saat dicetak.",
          ]}
        />
      </DocExample>

      <DocExample
        title="6. Keadaan grafik"
        description="Tinggi grafik tetap sama di setiap keadaan, supaya halaman tidak melompat."
        code={`if (isLoading) return <BaseSkeleton variant="rect" height="280px" />;
if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;
return <AppChart type="line" labels={labels} series={series} />;`}
      >
        <AppChart type="line" labels={[]} series={[]} ariaLabel="Contoh grafik kosong" />
        <DocNote>
          Teks di atas ditampilkan <code>AppChart</code> saat tidak ada data. Untuk keadaan lain, lihat{" "}
          <DocLink to="design-system/patterns">Patterns</DocLink>.
        </DocNote>
      </DocExample>
    </Stack>
  );
};

export default DocDesignSystemDataVisualization;
