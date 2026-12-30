import type { ReactNode } from "react";
import { Card } from "@chakra-ui/react";
import { Link } from "react-router-dom";

import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import UITable from "@/components/shared/molecules/UITable";
import { DOC_SECTION_CLASS, DocTocLayout } from "@/pages/cms/Documentation/components/Shared/DocToc";

import { COMMANDS } from "./examples";
import { InputTypeExamples, InputTypeTable } from "./InputTypeExamples";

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
  { file: "pages/cms/Products/module.json", purpose: "Catatan perintah pembuatnya, dibaca add:field", edit: "Jangan dihapus" },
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
    message: "Modul belum punya catatan perintah pembuatnya",
    solution: "Modulnya dibuat sebelum ada add:field. Tulis perintah aslinya di file module.json yang disebut, lalu jalankan lagi.",
  },
  {
    message: "File ini sudah ada",
    solution: "Modulnya pernah dibuat, dan tidak ada yang diubah. Untuk menggantinya, tambahkan -- --overwrite di akhir perintah.",
  },
  {
    message: "Modul sudah ada di src/pages/cms/...",
    solution: "Modulnya pernah dibuat di folder lain. Pakai --group yang sama, atau pindahkan dulu foldernya.",
  },
  {
    message: "Baris route detail/:id sudah diubah",
    solution: "Tab tidak bisa dipasang otomatis. Kembalikan baris itu di file route induknya, jalankan lagi, lalu ubah kembali.",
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

/** Urutannya sama dengan susunan di halaman. Nomornya dibuat otomatis. */
const SECTIONS = [
  { id: "mulai", name: "Buat modul pertama" },
  { id: "field", name: "Tentukan field sendiri" },
  { id: "tipe-input", name: "Semua tipe input" },
  { id: "contoh", name: "Contoh siap salin" },
  { id: "layout", name: "Layout form" },
  { id: "tabel", name: "Tabel server side atau client side" },
  { id: "menu-induk-uuid", name: "Tanpa menu, di dalam modul lain, dan UUID" },
  { id: "file", name: "File yang dibuat" },
  { id: "backend", name: "Sambungkan ke backend" },
  { id: "backend-lanjutan", name: "Backend untuk tipe lanjutan" },
  { id: "menambah-field", name: "Menambah field belakangan" },
  { id: "menghapus", name: "Menghapus modul" },
  { id: "masalah", name: "Jika ada masalah" },
].map(({ id, name }, index) => ({ id, title: `${index + 1}. ${name}` }));

const getTitle = (id: string) => SECTIONS.find((section) => section.id === id)?.title;

/* ================= BAGIAN HALAMAN ================= */

const Section = ({ id, description, children }: { id: string; description: ReactNode; children: ReactNode }) => (
  <Card.Root id={id} className={DOC_SECTION_CLASS}>
    <Card.Header>
      <Card.Title>{getTitle(id)}</Card.Title>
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

const SectionLink = ({ id }: { id: string }) => (
  <Link to={{ hash: id }} className="font-medium text-digital-blue-600 underline dark:text-digital-blue-300">
    {getTitle(id)}
  </Link>
);

const Code = ({ children }: { children: ReactNode }) => <code className="break-words text-xs">{children}</code>;

/* ================= HALAMAN ================= */

const ModuleGeneratorDocumentation = () => (
  <DocTocLayout items={SECTIONS}>
    <Section
      id="mulai"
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
        Tidak hafal cara menulisnya? Susun lewat form di{" "}
        <PageLink to="/documentations/module-generator/builder">Penyusun Perintah</PageLink>, lalu salin hasilnya.
      </Text>
      <Text>
        Tanpa daftar field, modulnya berisi <Code>name</Code>, <Code>description</Code>, dan <Code>is_active</Code>.
        Contoh hasilnya: <PageLink to="/tags">halaman Tags</PageLink>.
      </Text>
    </Section>

    <Section
      id="field"
      description="Tulis field setelah nama modul, dipisah spasi. Urutannya sama dengan urutan di form."
    >
      <Command>{COMMANDS.custom}</Command>
      <Text>
        Satu field ditulis <Code>nama:tipe:aturan</Code>. Namanya huruf kecil dengan garis bawah, sama seperti nama kolom
        di backend. Jika tipenya tidak ditulis, dianggap <Code>text</Code>.
      </Text>
      <Text>Ada 35 tipe, dari teks biasa sampai unggah gambar. Semuanya ada di <SectionLink id="tipe-input" />.</Text>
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
      id="tipe-input"
      description="Semua input ini bisa dicoba langsung, dan sama persis dengan yang dibuat generator."
    >
      <Text>Klik nama tipenya untuk langsung ke contohnya. Warnanya menunjukkan kelompok fungsinya.</Text>
      <InputTypeTable />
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

    <Section id="contoh" description="Ganti nama dan field-nya sesuai kebutuhan.">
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

    <Section id="layout" description="Atur jumlah kolom form, dan lebar tiap field di dalamnya.">
      <Text>
        Tanpa pilihan apa pun, form berisi dua kolom, dengan <Code>textarea</Code> dan <Code>richtext</Code> selebar form.
        Contoh dengan tiga kolom:
      </Text>
      <Command>{COMMANDS.layout}</Command>
      <UITable
        caption="Jumlah kolom"
        size="sm"
        rowKey="option"
        data={[
          { option: "--columns=1", result: "Satu kolom", use: "Form pendek, atau yang diisi berurutan" },
          { option: "--columns=2", result: "Dua kolom mulai dari tablet. Bawaan", use: "Kebanyakan modul" },
          { option: "--columns=3", result: "Dua kolom di tablet, tiga di layar lebar", use: "Banyak isian pendek, mis. kode dan tanggal" },
        ]}
        columns={[
          { key: "option", header: "Pilihan", cell: ({ option }) => <Code>{option}</Code> },
          { key: "result", header: "Hasilnya", isWrapped: true },
          { key: "use", header: "Cocok untuk", isWrapped: true },
        ]}
      />
      <UITable
        caption="Lebar field"
        size="sm"
        rowKey="rule"
        data={[
          { rule: "full", result: "Selebar form", example: "address:text:full" },
          { rule: "wide", result: "Dua kolom. Berguna di form tiga kolom", example: "summary:text:wide" },
          { rule: "single", result: "Satu kolom, mis. untuk textarea yang pendek", example: "notes:textarea:single" },
        ]}
        columns={[
          { key: "rule", header: "Tulis", cell: ({ rule }) => <Code>{rule}</Code> },
          { key: "result", header: "Hasilnya", isWrapped: true },
          { key: "example", header: "Contoh", cell: ({ example }) => <Code>{example}</Code> },
        ]}
      />
      <Text>
        Lebar ditulis di belakang tipe, bersama aturannya, dan berlaku untuk semua tipe. Di ponsel selalu satu kolom. Lihat
        susunannya sebelum membuat modul di{" "}
        <PageLink to="/documentations/module-generator/builder">Penyusun Perintah</PageLink>.
      </Text>

      <h3 className="font-semibold">Dibagi per bagian</h3>
      <Text>
        Tulis <Code>section=judul</Code> sebelum field pertama tiap bagian. Field sebelum bagian pertama masuk ke bagian
        General:
      </Text>
      <Command>{COMMANDS.sections}</Command>
      <Text>
        Tambahkan <Code>--tabs</Code> untuk menampilkan setiap bagian di dalam tab. Cocok untuk form dengan lebih dari sekitar
        sepuluh field:
      </Text>
      <Command>{COMMANDS.tabs}</Command>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Semua tab dikirim sekaligus, dan isiannya tidak hilang saat berpindah tab.</li>
        <li>
          Jika ada isian yang salah di tab lain, tab itu terbuka sendiri saat disimpan. Jumlah yang salah tampil di nama
          tab-nya.
        </li>
        <li>Judul lebih dari satu kata disambung tanda hubung: section=contact-info menjadi Contact info.</li>
        <li>Halaman detail ikut dibagi dengan judul yang sama. Tampilannya diatur terpisah, di bawah.</li>
      </ul>

      <h3 className="font-semibold">Beberapa bagian di dalam satu tab</h3>
      <Text>
        Tulis <Code>tab=judul</Code> untuk membuka tab, lalu beberapa <Code>section=</Code> di dalamnya. Field sebelum tab
        pertama masuk ke tab General. Dengan cara ini <Code>--tabs</Code> tidak perlu ditulis:
      </Text>
      <Command>{COMMANDS.tabSections}</Command>

      <h3 className="font-semibold">Daftar yang barisnya bisa ditambah dan dihapus</h3>
      <Text>
        Tulis <Code>list=nama</Code>, lalu isi setiap barisnya. Daftar berakhir di penanda berikutnya (<Code>list=</Code>,{" "}
        <Code>section=</Code>, atau <Code>tab=</Code>):
      </Text>
      <Command>{COMMANDS.list}</Command>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Minimal harus ada satu baris. Tambahkan <Code>:optional</Code> jika boleh kosong.
        </li>
        <li>Pakai bentuk jamak bahasa Inggris: list=items memberi judul Items, baris Item 1, dan tombol Add item.</li>
        <li>Semua tipe field bisa dipakai di dalamnya, termasuk relation dan unggah file. Hanya aturan unique yang belum.</li>
        <li>Datanya dikirim sebagai array di dalam data utamanya, mis. items: [&#123; product, qty, price &#125;].</li>
        <li>Tabel menampilkan jumlah barisnya, dan halaman detail menampilkan isinya sebagai tabel.</li>
      </ul>
      <Text>Daftar juga bisa diletakkan di dalam tab, bersama bagian lain:</Text>
      <Command>{COMMANDS.listInTab}</Command>

      <h3 className="font-semibold">Halaman detail: berurutan atau dalam tab</h3>
      <Text>
        Bawaannya semua isi detail berurutan ke bawah, jadi mudah dibaca sekaligus dan dicetak. Jika isinya panjang, tampilkan
        dalam tab yang bisa diklik dengan <Code>--detail=tabs</Code>:
      </Text>
      <Command>{COMMANDS.detailTabs}</Command>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Tab-nya sama dengan di form. Tanpa <Code>tab=</Code>, setiap bagian dan daftar menjadi tab sendiri.</li>
        <li>Tab yang terbuka ditulis di alamatnya, mis. ?tab=contact, jadi tetap sama saat dimuat ulang atau dibagikan.</li>
      </ul>
      <Text>Untuk modul yang sudah ada, dan untuk mengembalikannya:</Text>
      <Command>npm run add:field members -- --detail=tabs</Command>
      <Command>npm run add:field members -- --detail=stacked</Command>
    </Section>

    <Section
      id="tabel"
      description="Tentukan apakah pencarian, filter, dan urutan dikerjakan server atau browser."
    >
      <Text>Server side adalah bawaannya, jadi tidak perlu ditulis. Untuk client side:</Text>
      <Command>{COMMANDS.clientTable}</Command>
      <UITable
        caption="Perbedaannya"
        size="sm"
        rowKey="part"
        data={[
          { part: "Pengambilan data", server: "Satu halaman setiap kali", client: "Semua data di awal" },
          { part: "Cari, saring, urutkan", server: "Oleh server, setiap kali diubah", client: "Di browser, langsung tampil" },
          { part: "Pencarian", server: "Kolom yang ditentukan server", client: "Semua kolom teks dan angka di tabel" },
          { part: "Export CSV dan PDF", server: "Hanya halaman yang tampil", client: "Semua hasil pencarian" },
          { part: "Cocok untuk", server: "Data yang terus bertambah, mis. transaksi", client: "Data yang sedikit, mis. kategori dan cabang" },
        ]}
        columns={[
          { key: "part", header: "Bagian", isWrapped: true },
          { key: "server", header: "server", isWrapped: true },
          { key: "client", header: "client", isWrapped: true },
        ]}
      />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Jika jumlah datanya bisa lebih dari sekitar 1.000, pakai server side. Client side mengambil 100 data per permintaan
          sampai habis, jadi makin banyak datanya makin lama dibuka.
        </li>
        <li>Backend tidak perlu diubah. Keduanya memakai endpoint daftar yang sama.</li>
        <li>
          Di client side, kolom <Code>relation</Code> dicari dan diurutkan menurut id-nya, bukan namanya.
        </li>
        <li>
          Ingin menggantinya nanti? Di <Code>hooks/api/products/index.ts</Code>, ganti <Code>useList</Code> dengan{" "}
          <Code>useAll</Code> atau sebaliknya, lalu sesuaikan halaman List. Bandingkan dengan{" "}
          <PageLink to="/documentations/table/datatable/client-side">Client Side</PageLink> dan{" "}
          <PageLink to="/documentations/table/datatable/server-side">Server Side</PageLink>.
        </li>
      </ul>
    </Section>

    <Section
      id="menu-induk-uuid"
      description="Tiga pilihan ini ditulis paling akhir, setelah --."
    >
      <h3 className="font-semibold">Tanpa menu sidebar</h3>
      <Command>{COMMANDS.hidden}</Command>
      <Text>
        Halamannya tidak tampil di sidebar maupun pencarian, tetapi tetap bisa dibuka lewat alamatnya. Di{" "}
        <Code>menu.ts</Code> modulnya tetap terdaftar dengan <Code>isHidden: true</Code>. Jangan dihapus: dari situ izinnya
        dibaca, dan halaman yang tidak terdaftar terbuka untuk semua pengguna yang login.
      </Text>

      <h3 className="font-semibold">Sebagai tab di detail modul lain</h3>
      <Text>Buat dulu induknya, lalu sebutkan namanya di modul anak:</Text>
      <Command>npm run make:module projects name:text:unique</Command>
      <Command>npm run make:module tasks title:text status:select:todo/done -- --parent=projects</Command>
      <UITable
        caption="Hasilnya"
        size="sm"
        rowKey="part"
        data={[
          { part: "Daftar, sebagai tab", result: "/projects/detail/:id/tasks" },
          { part: "Tambah, detail, edit", result: "/projects/detail/:id/tasks/create, /detail/:taskId, /update/:taskId" },
          { part: "Endpoint", result: "/cms/projects/:id/tasks" },
          { part: "Folder", result: "pages/cms/Projects/Detail/tabs/Tasks" },
          { part: "Urutan dan nama tab", result: "pages/cms/Projects/Detail/Layout.tsx" },
        ]}
        columns={[
          { key: "part", header: "Bagian", isWrapped: true },
          { key: "result", header: "Lokasi", isWrapped: true, cell: ({ result }) => <Code>{result}</Code> },
        ]}
      />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Halaman detail induk yang sudah Anda ubah tidak disentuh. Tab dipasang lewat file route-nya.</li>
        <li>
          Id induk diambil dari alamat, jadi tidak ditulis sebagai field dan tidak ikut dikirim. Server mengisi{" "}
          <Code>project_id</Code> sendiri, dan wajib memeriksa bahwa datanya memang milik induk itu.
        </li>
        <li>
          Izinnya terpisah, mis. <Code>tasks.create</Code>. Pengguna juga butuh izin melihat induknya.
        </li>
        <li>
          Hanya satu tingkat, dan modul anak tidak bisa menjadi tujuan <Code>relation</Code>. Untuk tingkat berikutnya, buat
          modul biasa lalu hubungkan dengan <Code>relation</Code>.
        </li>
        <li>Nama modul anak harus unik di seluruh aplikasi. Untuk nama yang umum, pakai mis. <Code>project-notes</Code>.</li>
      </ul>

      <h3 className="font-semibold">Id berupa UUID</h3>
      <Command>{COMMANDS.uuid}</Command>
      <Text>
        Jika semua id di backend berupa UUID, ubah <Code>DEFAULT_ID_TYPE</Code> di{" "}
        <Code>scripts/make-module.config.mjs</Code> menjadi <Code>&quot;uuid&quot;</Code>, jadi tidak perlu ditulis setiap
        kali. Modul yang sudah dibuat tidak ikut berubah, dan boleh saling terhubung walaupun jenis id-nya berbeda.
      </Text>
    </Section>

    <Section
      id="file"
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
      id="backend"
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
      id="backend-lanjutan"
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
      id="menambah-field"
      description="Satu perintah memperbarui tipe, form, validasi, tabel, detail, data tiruan, dan test. Ubahan Anda sendiri tetap ada."
    >
      <Command>npm run add:field products weight:number</Command>
      <Text>
        Tidak perlu menghafal penulisannya: perintah ini juga bisa disusun di{" "}
        <PageLink to="/documentations/module-generator/builder?mode=add">Penyusun Perintah</PageLink>, dengan memilih modul
        dan letak field-nya.
      </Text>
      <Text>
        Penulisan field-nya sama dengan <Code>make:module</Code>. Tanpa pilihan lain, letaknya setelah field terakhir di luar
        daftar. Untuk menentukan letaknya, lalu untuk menambah isi baris di daftar:
      </Text>
      <Command>npm run add:field products weight:number -- --after=price</Command>
      <Command>npm run add:field invoices discount:rupiah -- --after=items.qty</Command>
      <Text>Bagian, tab, atau daftar baru selalu ditambahkan paling bawah:</Text>
      <Command>npm run add:field products section=shipping weight:number courier:text</Command>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Perintah pembuat modul dicatat di <Code>module.json</Code> di folder halamannya. File ini dibutuhkan, jadi jangan
          dihapus.
        </li>
        <li>
          Jika baris yang harus diubah sudah Anda ubah sendiri, tidak ada yang ditulis dan tempatnya ditunjukkan. Dengan{" "}
          <Code>-- --partial</Code>, yang lain tetap ditulis dan sisanya Anda tambahkan sendiri.
        </li>
        <li>
          Bagian, tab, atau daftar pertama mengubah susunan seluruh form. Tambahkan sebelum banyak mengubah form-nya.
        </li>
        <li>Commit dulu sebelum menjalankannya, supaya hasilnya mudah diperiksa dan dibatalkan.</li>
        <li>Data lama di backend belum punya nilainya. Pakai :optional, atau beri nilai awal di database.</li>
      </ul>

      <h3 className="font-semibold">Secara manual</h3>
      <Text>
        Untuk modul bawaan seperti Tags, yang tidak punya catatan. Contoh ini menambahkan <Code>color</Code> yang boleh
        kosong:
      </Text>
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
      id="menghapus"
      description="Satu perintah menghapus semua file modulnya, dan melepasnya dari route, menu, izin, dan API tiruan."
    >
      <Text>Tanpa pilihan tambahan, perintah ini hanya menampilkan yang akan dihapus:</Text>
      <Command>npm run remove:module products</Command>
      <Text>Jika sudah sesuai, hapus:</Text>
      <Command>npm run remove:module products -- --yes</Command>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          File yang belum tersimpan di git tidak dihapus, karena tidak bisa dikembalikan. Tambahkan <Code>--force</Code> jika
          memang tidak dibutuhkan.
        </li>
        <li>
          Ditolak jika modulnya masih dipakai, mis. sebagai tujuan <Code>relation</Code>, atau masih punya tab. File yang
          memakainya disebutkan.
        </li>
        <li>Untuk modul anak, tab-nya ikut dilepas dari halaman detail induknya.</li>
        <li>
          Semua isi folder modulnya ikut terhapus, termasuk file yang Anda tambahkan sendiri. Periksa daftarnya dulu.
        </li>
        <li>Hanya kode di aplikasi ini. Tabel dan endpoint di backend tidak tersentuh.</li>
      </ul>
    </Section>

    <Section id="masalah" description="Pesan yang mungkin muncul dan cara mengatasinya.">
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
  </DocTocLayout>
);

export default ModuleGeneratorDocumentation;
