import type { ReactNode } from "react";
import { Card, Stack } from "@chakra-ui/react";
import { Link } from "react-router-dom";

import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import UITable from "@/components/shared/molecules/UITable";

import { COMMANDS } from "./examples";
import { InputTypeExamples } from "./InputTypeExamples";

/* ================= DATA ================= */

const FIELD_RULES = [
  { rule: "(tanpa aturan)", meaning: "Wajib diisi.", example: "name:text" },
  { rule: "optional", meaning: "Boleh kosong. Dikirim sebagai null.", example: "notes:textarea:optional" },
  { rule: "unique", meaning: "Tidak boleh kembar. Untuk text, email, url, phone, tel, nik, dan npwp. Diperiksa oleh server.", example: "code:text:unique" },
];

const FILES = [
  { file: "types/product.types.ts", purpose: "Bentuk data", edit: "Saat field berubah" },
  { file: "services/product.service.ts", purpose: "Alamat endpoint", edit: "Jika endpoint backend berbeda" },
  { file: "hooks/api/products/index.ts", purpose: "Hook untuk mengambil dan menyimpan data", edit: "Untuk menambah hook khusus" },
  { file: "mocks/products.ts", purpose: "API tiruan dan data contoh", edit: "Untuk mengganti data contoh" },
  { file: "routes/private/products.routes.tsx", purpose: "Alamat halaman", edit: "Jarang" },
  { file: "pages/cms/Products/List", purpose: "Tabel, pencarian, filter, hapus", edit: "Kolom dan filter tabel" },
  { file: "pages/cms/Products/components/ProductForm", purpose: "Form dan aturan validasinya", edit: "Label, susunan, dan validasi" },
  { file: "pages/cms/Products/Create, Update, Detail", purpose: "Halaman tambah, edit, dan detail", edit: "Isi halaman detail" },
  { file: "pages/cms/Products/options.ts", purpose: "Label pilihan. Hanya ada jika memakai select", edit: "Teks pilihan" },
  { file: "pages/cms/Products/index.test.tsx", purpose: "Test semua alur di atas", edit: "Saat perilakunya berubah" },
];

const ENDPOINTS = [
  { method: "GET", path: "/cms/products", use: "Daftar", result: "Data per halaman" },
  { method: "GET", path: "/cms/products/:id", use: "Detail dan form edit", result: "Satu data, atau 404" },
  { method: "POST", path: "/cms/products", use: "Tambah", result: "Data baru, atau 422" },
  { method: "PUT", path: "/cms/products/:id", use: "Edit", result: "Data terbaru, atau 422" },
  { method: "DELETE", path: "/cms/products/:id", use: "Hapus. Hapus massal memanggilnya satu per satu", result: "data: null" },
];

const QUERY_PARAMS = [
  { param: "page, per_page", meaning: "Halaman dan jumlah baris", example: "page=1&per_page=10" },
  { param: "search", meaning: "Kata pencarian", example: "search=kopi" },
  { param: "sort_by, sort_dir", meaning: "Kolom dan arah urutan", example: "sort_by=name&sort_dir=asc" },
  { param: "nama field select", meaning: "Filter pilihan", example: "level=low" },
  { param: "nama field switch", meaning: "Filter Yes/No, ditulis 1 atau 0", example: "is_active=1" },
  { param: "nama field date + _from, _to", meaning: "Filter rentang tanggal", example: "created_at_from=2026-01-01" },
];

const PROBLEMS = [
  {
    message: "File ini sudah ada",
    solution: "Modulnya pernah dibuat, dan tidak ada yang diubah. Untuk menggantinya, tambahkan -- --overwrite di akhir perintah.",
  },
  {
    message: "Modul sudah ada di src/pages/cms/...",
    solution: "Modulnya pernah dibuat di folder lain. Pakai --group yang sama, atau pindahkan dulu foldernya.",
  },
  {
    message: "File ini belum di-commit dan akan hilang jika ditimpa",
    solution: "Commit dulu file yang disebut, lalu jalankan lagi.",
  },
  {
    message: 'Penanda "// make:module" tidak ditemukan',
    solution: "Komentar penandanya terhapus. Kembalikan ke file yang disebut, karena di situ modul baru didaftarkan.",
  },
  {
    message: "Field pertama harus text dan wajib diisi",
    solution: "Field pertama menjadi judul data. Pindahkan field seperti name atau title ke urutan pertama.",
  },
  {
    message: "Modul ... belum ada, atau tidak punya field teks",
    solution: "Untuk relation, buat dulu modul tujuannya. Jika datanya tidak punya name, tulis field lain, mis. post_id:relation:posts/title.",
  },
  {
    message: "Menu tidak muncul, atau aksesnya ditolak",
    solution: "Modul baru hanya untuk superadmin dan admin. Ubah roles pada menunya di components/layouts/Sidebar/menu.ts.",
  },
  {
    message: "Data kembali ke awal setelah refresh",
    solution: "Itu data tiruan. Data tersimpan permanen setelah memakai backend.",
  },
];

/* ================= BAGIAN HALAMAN ================= */

const Section = ({ title, description, children }: { title: string; description: ReactNode; children: ReactNode }) => (
  <Card.Root>
    <Card.Header>
      <Card.Title>{title}</Card.Title>
      <Card.Description>{description}</Card.Description>
    </Card.Header>
    <Card.Body>
      <div className="grid grid-cols-1 gap-5">{children}</div>
    </Card.Body>
  </Card.Root>
);

const Command = ({ children }: { children: string }) => (
  <UICodeSnippet code={children} language="bash" showLineNumbers={false} />
);

const Text = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-gray-700 dark:text-gray-300">{children}</p>
);

const PageLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="font-medium text-digital-blue-600 underline dark:text-digital-blue-300">
    {children}
  </Link>
);

const Code = ({ children }: { children: ReactNode }) => <code className="break-words text-xs">{children}</code>;

/* ================= HALAMAN ================= */

const ModuleGeneratorDocumentation = () => (
  <Stack gap={6}>
    <Section
      title="1. Buat modul pertama"
      description="Satu perintah menghasilkan halaman yang langsung bisa menampilkan, menambah, mengubah, dan menghapus data."
    >
      <Text>
        Jalankan di terminal, dari folder project. Nama modul memakai bahasa Inggris, bentuk jamak, dan huruf kecil. Jika
        lebih dari satu kata, sambung dengan tanda hubung, mis. <Code>blog-posts</Code>.
      </Text>
      <Command>{COMMANDS.basic}</Command>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Buka <Code>/products</Code>. Menunya sudah ada di sidebar, di kelompok Other.
        </li>
        <li>Coba tambah, edit, dan hapus. Isinya data tiruan, jadi backend belum diperlukan.</li>
        <li>Sesuaikan kodenya. Hasilnya file biasa yang bebas diubah.</li>
      </ol>
      <Text>
        Tanpa daftar field, modulnya berisi <Code>name</Code>, <Code>description</Code>, dan <Code>is_active</Code>.
        Contoh hasilnya: <PageLink to="/tags">halaman Tags</PageLink>.
      </Text>
    </Section>

    <Section
      title="2. Tentukan field sendiri"
      description="Tulis field setelah nama modul, dipisah spasi. Urutannya sama dengan urutan di form."
    >
      <Command>{COMMANDS.custom}</Command>
      <Text>
        Satu field ditulis <Code>nama:tipe:aturan</Code>. Namanya huruf kecil dengan garis bawah, sama seperti nama kolom
        di backend. Jika tipenya tidak ditulis, dianggap <Code>text</Code>.
      </Text>
      <Text>Ada 35 tipe, dari teks biasa sampai unggah gambar. Semuanya ada di bagian 3.</Text>
      <UITable
        caption="Aturan field"
        size="sm"
        rowKey="rule"
        data={FIELD_RULES}
        columns={[
          { key: "rule", header: "Aturan", cell: ({ rule }) => <Code>{rule}</Code> },
          { key: "meaning", header: "Artinya", isWrapped: true },
          { key: "example", header: "Contoh", cell: ({ example }) => <Code>{example}</Code> },
        ]}
      />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Field pertama menjadi judul data, jadi harus text dan wajib diisi.</li>
        <li>
          Pilihan select dipisah garis miring, dan aturannya ditulis paling akhir: <Code>level:select:low/high:optional</Code>.
        </li>
        <li>
          <Code>id</Code> dan <Code>created_at</Code> dibuat otomatis, jadi tidak perlu ditulis.
        </li>
        <li>
          <Code>switch</Code>, <Code>checkbox</Code>, <Code>slider</Code>, dan <Code>color</Code> selalu terisi, jadi tidak
          memakai aturan.
        </li>
      </ul>
    </Section>

    <Section
      title="3. Semua tipe input"
      description="Semua input ini bisa dicoba langsung, dan sama persis dengan yang dibuat generator."
    >
      <Text>Contoh dengan tipe dasar, lalu dengan tipe lanjutan:</Text>
      <Command>{COMMANDS.allTypes}</Command>
      <Command>{COMMANDS.advanced}</Command>
      <Text>Dengan <Code>AppDatePicker</Code> dan <Code>AppSelect2</Code>:</Text>
      <Command>{COMMANDS.pickers}</Command>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          <Code>date</Code> memakai kalender bawaan browser. <Code>datepicker</Code> memakai <Code>AppDatePicker</Code>, yang
          tampilannya sama di semua browser.
        </li>
        <li>
          <Code>select</Code> untuk pilihan yang sedikit. <Code>select2</Code> memakai <Code>AppSelect2</Code>, yang bisa
          dicari, untuk daftar yang panjang. Jika pilihannya dari modul lain, pakai <Code>relation</Code>.
        </li>
        <li>
          Jika backend butuh kolom tanggal mulai dan selesai yang terpisah, pakai dua field <Code>datepicker</Code>, bukan{" "}
          <Code>daterange</Code>.
        </li>
      </ul>
      <InputTypeExamples />
      <Text>
        Tidak tersedia sebagai tipe: password, karena tidak boleh dikirim kembali atau tampil di tabel. Untuk akun, pakai
        modul Users. <PageLink to="/documentations/form/region-select">Pilih Wilayah</PageLink> juga belum, karena sumber
        data wilayahnya berbeda di setiap aplikasi.
      </Text>
    </Section>

    <Section title="4. Contoh siap salin" description="Ganti nama dan field-nya sesuai kebutuhan.">
      <Text>Artikel, dengan status dan tanggal terbit yang boleh kosong:</Text>
      <Command>{COMMANDS.articles}</Command>
      <Text>Karyawan, dengan nomor induk yang tidak boleh kembar:</Text>
      <Command>{COMMANDS.employees}</Command>
      <Text>Kupon, dengan masa berlaku:</Text>
      <Command>{COMMANDS.coupons}</Command>
      <Text>
        Bentuk tunggalnya tidak lazim? Tulis sendiri setelah garis miring. Bentuk tunggal dipakai untuk nama tipe dan teks
        tombol, mis. &quot;Add news item&quot;:
      </Text>
      <Command>{COMMANDS.news}</Command>
      <Text>
        Modulnya sudah banyak? Simpan halamannya di folder grup dengan <Code>--group</Code>, yang ditulis paling akhir
        setelah <Code>--</Code>:
      </Text>
      <Command>{COMMANDS.group}</Command>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Halamannya dibuat di <Code>src/pages/cms/Sales/Products</Code>. File lain tetap di tempat biasanya.
        </li>
        <li>
          Alamatnya tetap <Code>/products</Code>, dan menunya tetap di kelompok Other. Pindahkan menunya sendiri di{" "}
          <Code>components/layouts/Sidebar/menu.ts</Code>.
        </li>
        <li>Foldernya dibuat otomatis jika belum ada. Huruf besar kecilnya harus sama dengan folder yang sudah ada.</li>
      </ul>
      <Text>
        Kedalamannya bebas, termasuk di dalam folder modul lain. Yang ini dibuat di{" "}
        <Code>src/pages/cms/Sales/Retail/components/Brands</Code>:
      </Text>
      <Command>{COMMANDS.nestedGroup}</Command>
    </Section>

    <Section
      title="5. File yang dibuat"
      description="Semua ada di folder src. Contohnya memakai modul products tanpa grup."
    >
      <UITable
        caption="File modul products"
        isCaptionHidden
        size="sm"
        rowKey="file"
        data={FILES}
        columns={[
          { key: "file", header: "File", isWrapped: true, cell: ({ file }) => <Code>{file}</Code> },
          { key: "purpose", header: "Isinya", isWrapped: true },
          { key: "edit", header: "Kapan diubah", isWrapped: true },
        ]}
      />
      <Text>
        Modulnya juga didaftarkan di <Code>routes/private/index.tsx</Code>, <Code>mocks/handlers.ts</Code>, dan{" "}
        <Code>components/layouts/Sidebar/menu.ts</Code>. Jangan hapus komentar <Code>{"// make:module"}</Code> di ketiga
        file itu, karena menjadi penanda tempat modul berikutnya.
      </Text>
      <Text>Jalankan test modulnya setiap kali selesai mengubah:</Text>
      <Command>npx vitest run src/pages/cms/Products</Command>
    </Section>

    <Section
      title="6. Sambungkan ke backend"
      description={
        <>
          Matikan API tiruan dengan <Code>VITE_API_MOCK=false</Code> di <Code>.env.development</Code>, lalu jalankan ulang{" "}
          <Code>npm run dev</Code>. Pengaturan ini berlaku untuk semua modul, termasuk login.
        </>
      }
    >
      <UITable
        caption="Endpoint yang harus disediakan backend"
        size="sm"
        rowKey={({ method, path }) => `${method} ${path}`}
        data={ENDPOINTS}
        columns={[
          { key: "method", header: "Method" },
          { key: "path", header: "Path", cell: ({ path }) => <Code>{path}</Code> },
          { key: "use", header: "Dipakai untuk", isWrapped: true },
          { key: "result", header: "Jawaban", isWrapped: true },
        ]}
      />
      <UITable
        caption="Parameter untuk daftar"
        size="sm"
        rowKey="param"
        data={QUERY_PARAMS}
        columns={[
          { key: "param", header: "Parameter", isWrapped: true, cell: ({ param }) => <Code>{param}</Code> },
          { key: "meaning", header: "Artinya", isWrapped: true },
          { key: "example", header: "Contoh", cell: ({ example }) => <Code>{example}</Code> },
        ]}
      />
      <Text>Bentuk jawaban untuk daftar. Untuk satu data, isi data langsung objeknya:</Text>
      <UICodeSnippet
        language="json"
        fileName="GET /cms/products"
        code={`{
  "success": true,
  "message": "OK",
  "data": {
    "data": [
      { "id": 1, "name": "Kopi Gayo", "price": 85000, "level": "low", "notes": null, "created_at": "2026-01-10T03:00:00.000Z" }
    ],
    "meta": { "current_page": 1, "from": 1, "last_page": 3, "per_page": 10, "to": 10, "total": 24 },
    "links": { "first": "...", "last": "...", "prev": null, "next": "..." }
  }
}`}
      />
      <Text>Jika isiannya ditolak, jawab dengan status 422. Pesannya otomatis tampil di kolom yang namanya sama:</Text>
      <UICodeSnippet
        language="json"
        fileName="422"
        code={`{
  "message": "The name has already been taken.",
  "errors": { "name": ["The name has already been taken."] }
}`}
      />
      <Text>
        Path-nya berbeda? Cukup ubah di <Code>services/product.service.ts</Code>.
      </Text>
    </Section>

    <Section
      title="7. Backend untuk tipe lanjutan"
      description="Kebanyakan tipe hanya mengirim teks atau angka. Tiga ini butuh penyesuaian di backend."
    >
      <h3 className="font-semibold">image dan file</h3>
      <Text>
        File langsung diunggah saat dipilih, lalu alamatnya yang disimpan di data. Backend perlu satu endpoint untuk semua
        modul, yaitu <Code>POST /cms/uploads</Code> dengan <Code>multipart/form-data</Code> dan field <Code>file</Code>:
      </Text>
      <UICodeSnippet
        language="json"
        fileName="POST /cms/uploads"
        code={`{
  "success": true,
  "message": "File uploaded",
  "data": { "url": "https://cdn.example.com/uploads/foto.png" }
}`}
      />
      <Text>
        Batas 5 MB di form hanya membantu pengguna. Ukuran dan jenis file tetap wajib diperiksa di server. File yang diunggah
        tetapi datanya batal disimpan perlu dibersihkan berkala. Alamat endpoint-nya diatur di{" "}
        <Code>services/upload.service.ts</Code>.
      </Text>

      <h3 className="font-semibold">relation</h3>
      <Text>
        Yang dikirim hanya id-nya. Saat membaca data, sertakan juga data terkaitnya supaya namanya bisa ditampilkan tanpa
        permintaan tambahan:
      </Text>
      <UICodeSnippet
        language="json"
        fileName="GET /cms/articles/1"
        code={`{
  "id": 1,
  "title": "Panduan kopi",
  "tag_id": 7,
  "tag": { "id": 7, "name": "Kopi" }
}`}
      />
      <Text>
        Modul tujuannya harus sudah dibuat dengan generator ini, dan pengguna butuh izin melihatnya, mis.{" "}
        <Code>tags.view</Code>. Jika yang ditampilkan bukan <Code>name</Code>, tulis field-nya:{" "}
        <Code>post_id:relation:posts/title</Code>.
      </Text>

      <h3 className="font-semibold">richtext dan signature</h3>
      <Text>
        <Code>richtext</Code> disimpan sebagai teks JSON, bukan HTML, dan ditampilkan kembali dengan <Code>AppEditor</Code>.{" "}
        <Code>signature</Code> disimpan sebagai data URL. Keduanya bisa panjang, jadi pakai kolom <Code>longText</Code>, bukan{" "}
        <Code>string</Code>.
      </Text>
    </Section>

    <Section
      title="8. Menambah field belakangan"
      description="Perintahnya hanya untuk membuat modul baru. Field tambahan ditulis manual. Contoh ini menambahkan color yang boleh kosong ke modul Tags."
    >
      <UICodeSnippet
        language="ts"
        fileName="types/tag.types.ts"
        code={`export interface Tag {
  // ...
  color: string | null;
}`}
      />
      <Text>Sekarang jalankan perintah ini. Bagian yang belum diisi akan disebut satu per satu, di mocks dan form:</Text>
      <Command>npm run typecheck</Command>
      <UICodeSnippet
        language="ts"
        fileName="mocks/tags.ts"
        code={`return {
  // ...
  color: "blue",
};`}
      />
      <UICodeSnippet
        language="ts"
        fileName="TagForm/formSchema.ts"
        code={`color: z.string().trim().max(255, "Color is too long"),`}
      />
      <UICodeSnippet
        fileName="TagForm/index.tsx"
        code={`// EMPTY_VALUES
color: "",

// toFormValues
color: tag.color ?? "",

// toPayload
color: values.color || null,

// di dalam form
<UIFormField label="Color" error={errors.color?.message}>
  <BaseTextInput name="color" autoComplete="off" registration={register("color")} />
</UIFormField>`}
      />
      <Text>Terakhir, tampilkan di tabel dan halaman detail:</Text>
      <UICodeSnippet
        fileName="List dan Detail"
        code={`// List/index.tsx, di dalam createColumns
color: { header: "Color", format: (value) => value ?? "-" },

// Detail/index.tsx, di dalam <dl>
<CrudDetailItem label="Color">{tag.color}</CrudDetailItem>`}
      />
    </Section>

    <Section
      title="9. Menghapus modul"
      description="Tidak ada perintah khusus. Hapus file dan pendaftarannya."
    >
      <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Hapus semua file di tabel bagian 5.</li>
        <li>
          Hapus dua baris <Code>productsRoutes</Code> di <Code>routes/private/index.tsx</Code>.
        </li>
        <li>
          Hapus dua baris <Code>productsMock</Code> di <Code>mocks/handlers.ts</Code>.
        </li>
        <li>
          Hapus menunya di <Code>components/layouts/Sidebar/menu.ts</Code>.
        </li>
        <li>
          Jalankan <Code>npm run typecheck</Code> untuk memastikan tidak ada yang tertinggal.
        </li>
      </ol>
    </Section>

    <Section title="10. Jika ada masalah" description="Pesan yang mungkin muncul dan cara mengatasinya.">
      <UITable
        caption="Masalah dan solusinya"
        isCaptionHidden
        size="sm"
        rowKey="message"
        data={PROBLEMS}
        columns={[
          { key: "message", header: "Pesan atau gejala", isWrapped: true },
          { key: "solution", header: "Solusi", isWrapped: true },
        ]}
      />
      <Text>
        Ingin menulis semuanya manual? Lihat{" "}
        <PageLink to="/documentations/integration-api/new-resource">Resource Baru</PageLink>.
      </Text>
      <Text>
        Ingin mengubah pola untuk semua modul berikutnya? Edit <Code>scripts/make-module.templates.mjs</Code>, atau{" "}
        <Code>scripts/make-module.fields.mjs</Code> untuk satu tipe field. Modul yang
        sudah dibuat tidak ikut berubah.
      </Text>
    </Section>
  </Stack>
);

export default ModuleGeneratorDocumentation;
