import { Stack } from "@chakra-ui/react";
import { Inbox, PlusCircle } from "lucide-react";

import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscEmptyData = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            Tampilkan keadaan kosong dengan <code>title</code>, <code>description</code>, dan <code>icon</code>. Isi{" "}
            <code>action</code> untuk ajakan langkah berikutnya.
          </>
        }
        code={`import { PlusCircle } from "lucide-react";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";

<BaseEmptyData
  icon={PlusCircle}
  title="Belum ada produk"
  description="Tambahkan produk pertama Anda."
  action={<Button>Tambah produk</Button>}
/>`}
      >
        <BaseEmptyData
          icon={PlusCircle}
          title="Belum ada produk"
          description="Tambahkan produk pertama Anda."
          action={
            <button className="rounded-lg bg-primary-600 px-4 py-2 text-white hover:bg-primary-700">
              Tambah produk
            </button>
          }
        />
      </DocExample>

      <DocExample
        title="2. Ikon default"
        description={
          <>
            Tanpa <code>icon</code>, komponen memakai ikon kotak masuk (<code>Inbox</code>).
          </>
        }
        code={`<BaseEmptyData title="Tidak ada pesan" />`}
      >
        <BaseEmptyData title="Tidak ada pesan" description="Pesan baru akan muncul di sini." />
      </DocExample>

      <DocExample
        title="3. Ilustrasi"
        description={
          <>
            <code>illustration</code> menerima URL gambar atau elemen React sebagai pengganti ikon.
          </>
        }
        code={`<BaseEmptyData
  illustration="https://placehold.co/600x400/EEE/31343C"
  title="Belum ada data"
/>`}
      >
        <BaseEmptyData
          illustration="https://placehold.co/600x400/EEE/31343C"
          title="Belum ada data"
          description="Ilustrasi kustom."
        />
      </DocExample>

      <DocExample
        title="4. Status loading"
        description={
          <>
            <code>loading</code> menampilkan placeholder skeleton, bukan pesan kosong. Berguna saat data sedang
            diambil.
          </>
        }
        code={`<BaseEmptyData loading />`}
      >
        <BaseEmptyData loading />
      </DocExample>

      <DocExample
        title="5. Mode tabel"
        description={
          <>
            Di dalam tabel, gunakan <code>tableMode</code> dengan <code>colSpan</code> sesuai jumlah kolom agar pesan
            membentang di seluruh lebar tabel.
          </>
        }
        code={`<table>
  <tbody>
    <BaseEmptyData tableMode colSpan={10} fullHeight />
  </tbody>
</table>`}
      >
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-white/10">
          <table className="w-full text-sm">
            <tbody>
              <BaseEmptyData tableMode colSpan={4} />
            </tbody>
          </table>
        </div>
      </DocExample>

      <DocExample
        title="6. Tinggi penuh"
        description={
          <>
            <code>fullHeight</code> membuat komponen mengisi tinggi parent, cocok untuk area konten yang kosong.
          </>
        }
        code={`<div className="h-64">
  <BaseEmptyData fullHeight icon={Inbox} title="Kosong" />
</div>`}
      >
        <div className="h-64 rounded-lg border border-dashed border-gray-300 dark:border-white/20">
          <BaseEmptyData fullHeight icon={Inbox} title="Kosong" />
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocMiscEmptyData;
