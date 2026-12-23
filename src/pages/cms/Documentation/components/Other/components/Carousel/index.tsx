import { useState } from "react";
import { Center, Stack, Text } from "@chakra-ui/react";

import UICarousel from "@/components/shared/molecules/UICarousel";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const BANNERS = [
  { title: "Promo akhir tahun", color: "blue" },
  { title: "Gratis ongkir", color: "teal" },
  { title: "Produk baru", color: "purple" },
  { title: "Diskon anggota", color: "orange" },
];
const PRODUCTS = ["Kemeja", "Sepatu", "Tas", "Topi", "Jaket", "Jam tangan"];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "children", type: "ReactNode", defaultValue: "wajib diisi", note: "Setiap anak menjadi satu slide." },
  { name: "ariaLabel", type: "string", defaultValue: "wajib diisi", note: "Nama carousel untuk pembaca layar." },
  { name: "slidesPerPage", type: "number", defaultValue: "1", note: "Jumlah slide yang terlihat sekaligus." },
  { name: "slidesPerMove", type: 'number | "auto"', defaultValue: '"auto"', note: "Jumlah slide yang bergeser setiap kali pindah." },
  { name: "spacing", type: "string", defaultValue: '"16px"', note: "Jarak antar slide." },
  { name: "loop", type: "boolean", defaultValue: "false", note: "Kembali ke awal setelah slide terakhir. Selalu aktif saat putar otomatis." },
  { name: "autoplayDelay", type: "number", note: "Jeda putar otomatis dalam milidetik. Kosong berarti tidak otomatis." },
  { name: "allowMouseDrag", type: "boolean", defaultValue: "false", note: "Slide bisa digeser dengan mouse. Sentuhan selalu bisa." },
  { name: "page", type: "number", note: "Halaman aktif, terkontrol. Dimulai dari 0." },
  { name: "defaultPage", type: "number", defaultValue: "0", note: "Halaman awal." },
  { name: "onPageChange", type: "(page: number) => void", note: "Dipanggil saat halaman berganti." },
  { name: "showArrows", type: "boolean", defaultValue: "true", note: "Tampilkan tombol sebelumnya/berikutnya." },
  { name: "arrowPlacement", type: '"inside" | "bottom"', defaultValue: '"inside"', note: "inside di atas slide, bottom di bawahnya." },
  { name: "showIndicators", type: "boolean", defaultValue: "true", note: "Tampilkan titik halaman." },
  { name: "orientation", type: '"horizontal" | "vertical"', defaultValue: '"horizontal"', note: "Arah geser." },
  { name: "height", type: "token size | string", note: "Tinggi area slide. Wajib untuk vertical." },
  { name: "className", type: "string", note: "Class tambahan." },
];

const banners = BANNERS.map(({ title, color }) => (
  <Center key={title} height="48" rounded="lg" bg={`${color}.solid`} color="white" fontSize="xl" fontWeight="semibold">
    {title}
  </Center>
));

const DocOtherCarousel = () => {
  const [page, setPage] = useState(0);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UICarousel</code> menampilkan isi secara bergantian. Setiap anak menjadi satu slide: gambar, kartu, atau
            elemen lain.
          </>
        }
        code={`import UICarousel from "@/components/shared/molecules/UICarousel";

<UICarousel ariaLabel="Promo bulan ini">
  {banners.map((banner) => (
    <img key={banner.id} src={banner.url} alt={banner.title} />
  ))}
</UICarousel>`}
      >
        <UICarousel ariaLabel="Promo bulan ini">{banners}</UICarousel>
      </DocExample>

      <DocExample
        title="2. Beberapa slide sekaligus"
        description={
          <>
            <code>slidesPerPage</code> menampilkan beberapa slide. Untuk kartu, <code>arrowPlacement="bottom"</code>{" "}
            mencegah panah menutupi isinya.
          </>
        }
        code={`<UICarousel ariaLabel="Produk terlaris" slidesPerPage={3} arrowPlacement="bottom" allowMouseDrag>
  {products.map((product) => <ProductCard key={product.id} {...product} />)}
</UICarousel>`}
      >
        <UICarousel ariaLabel="Produk terlaris" slidesPerPage={3} arrowPlacement="bottom" allowMouseDrag>
          {PRODUCTS.map((product) => (
            <Center key={product} height="32" rounded="lg" borderWidth="1px">
              {product}
            </Center>
          ))}
        </UICarousel>
      </DocExample>

      <DocExample
        title="3. Putar otomatis"
        description={
          <>
            Isi <code>autoplayDelay</code> dengan jeda dalam milidetik. Tombol jeda selalu tampil, dan putar otomatis mati
            jika pengguna meminta animasi dikurangi di pengaturan perangkatnya.
          </>
        }
        code={`<UICarousel ariaLabel="Promo bulan ini" autoplayDelay={3000}>...</UICarousel>`}
      >
        <UICarousel ariaLabel="Promo berputar otomatis" autoplayDelay={3000}>
          {banners}
        </UICarousel>
      </DocExample>

      <DocExample
        title="4. Vertikal"
        description={
          <>
            <code>orientation="vertical"</code> menggeser ke bawah dan butuh <code>height</code>.
          </>
        }
        code={`<UICarousel ariaLabel="Pengumuman" orientation="vertical" height="48">...</UICarousel>`}
      >
        <UICarousel ariaLabel="Promo vertikal" orientation="vertical" height="48">
          {banners}
        </UICarousel>
      </DocExample>

      <DocExample
        title="5. Terkontrol"
        description={
          <>
            Pakai <code>page</code> dan <code>onPageChange</code> untuk mengatur halaman dari luar.
          </>
        }
        code={`const [page, setPage] = useState(0);

<UICarousel ariaLabel="Promo" page={page} onPageChange={setPage} loop>...</UICarousel>`}
      >
        <UICarousel ariaLabel="Promo terkontrol" page={page} onPageChange={setPage} loop>
          {banners}
        </UICarousel>
        <Text fontSize="sm" color="fg.muted">
          Halaman {page + 1} dari {BANNERS.length}
        </Text>
      </DocExample>

      <DocExample
        title="6. Parameter"
        description="Semua props UICarousel."
        code={`<UICarousel ariaLabel="Galeri" showIndicators={false} spacing="8px">...</UICarousel>`}
      >
        <DocPropsTable caption="Props UICarousel" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Jangan taruh informasi penting hanya di slide kedua dan seterusnya, karena bisa terlewat.</li>
          <li>
            Untuk melihat gambar dalam ukuran besar, pakai <code>AppImageGallery</code>.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherCarousel;
