import { Stack } from "@chakra-ui/react";
import { Eye, FileText, Users } from "lucide-react";

import UIStatCard from "@/components/shared/molecules/UIStatCard";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocPanelStatCard = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIStatCard</code> menampilkan angka utama (KPI) dengan ikon dan label. Tanpa <code>change</code>, hanya
            nilai yang tampil.
          </>
        }
        code={`import { Users } from "lucide-react";
import UIStatCard from "@/components/shared/molecules/UIStatCard";

<UIStatCard icon={Users} label="Total pengguna" value="1,234" />`}
      >
        <div className="max-w-xs">
          <UIStatCard icon={Users} label="Total pengguna" value="1,234" />
        </div>
      </DocExample>

      <DocExample
        title="2. Perubahan persentase"
        description={
          <>
            <code>change</code> menampilkan persentase perubahan. Angka positif berwarna hijau, negatif berwarna merah.{" "}
            <code>changeLabel</code> menambahkan keterangan di belakangnya.
          </>
        }
        code={`<UIStatCard icon={Users} label="Total pengguna" value="1,234" change={12} changeLabel="dibanding bulan lalu" />
<UIStatCard icon={Eye} label="Kunjungan" value="12.5K" change={-3} />`}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <UIStatCard icon={Users} label="Total pengguna" value="1,234" change={12} changeLabel="dibanding bulan lalu" />
          <UIStatCard icon={FileText} label="Halaman" value="56" change={8} />
          <UIStatCard icon={Eye} label="Kunjungan" value="12.5K" change={-3} />
        </div>
      </DocExample>

      <DocExample
        title="3. Susunan grid dashboard"
        description="Letakkan beberapa kartu dalam grid agar sejajar di layar lebar dan bertumpuk di layar kecil."
        code={`<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
  <UIStatCard ... />
  <UIStatCard ... />
  <UIStatCard ... />
</div>`}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <UIStatCard icon={Users} label="Pengguna aktif" value="980" change={5} />
          <UIStatCard icon={FileText} label="Artikel" value="210" change={0} />
          <UIStatCard icon={Eye} label="Tayangan" value="48K" change={-1} />
        </div>
      </DocExample>

      <DocExample
        title="4. Garis tren"
        description={
          <>
            <code>trend</code> menggambar garis kecil dari nilai terlama ke terbaru, dengan warna aksen aplikasi. Data yang
            panjang diringkas menjadi 12 titik.
          </>
        }
        code={`<UIStatCard icon={Users} label="Pengunjung" value="2,310" change={12} trend={[210, 260, 240, 310, 380, 420, 490]} />`}
      >
        <div className="max-w-xs">
          <UIStatCard icon={Users} label="Pengunjung" value="2,310" change={12} trend={[210, 260, 240, 310, 380, 420, 490]} />
        </div>
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props UIStatCard."
        code={`interface UIStatCardProps {
  icon: ElementType;
  label: string;
  value: string | number;
  change?: number;        // persen, positif hijau, negatif merah
  changeLabel?: string;   // teks setelah nilai perubahan
  trend?: number[];       // nilai terlama ke terbaru, untuk garis kecil
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>value</code> ditampilkan apa adanya, jadi format angka seperti "12.5K" diatur di pemanggil.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelStatCard;
