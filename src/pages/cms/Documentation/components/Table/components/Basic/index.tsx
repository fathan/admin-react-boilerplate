import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Link } from "react-router-dom";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import UITable, { type UITableColumn, type UITableProps } from "@/components/shared/molecules/UITable";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "columns", type: "UITableColumn<TData>[]", note: "Daftar kolom. Wajib." },
  { name: "data", type: "TData[]", note: "Baris yang ditampilkan. Wajib." },
  { name: "rowKey", type: "keyof TData | (row) => string | number", note: "Nilai unik setiap baris. Wajib." },
  { name: "caption", type: "string", note: "Judul tabel, juga dibacakan pembaca layar. Wajib." },
  { name: "isCaptionHidden", type: "boolean", defaultValue: "false", note: "Sembunyikan judul, tetapi tetap dibacakan." },
  { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', note: "Kerapatan baris." },
  { name: "isStriped", type: "boolean", defaultValue: "false", note: "Warna latar berselang-seling." },
  { name: "isHoverable", type: "boolean", defaultValue: "false", note: "Sorot baris di bawah kursor." },
  { name: "hasColumnBorder", type: "boolean", defaultValue: "false", note: "Garis pemisah antarkolom." },
  { name: "maxHeight", type: "number | string", note: "Batas tinggi. Judul kolom dan baris ringkasan tetap terlihat saat digulir." },
  { name: "isFirstColumnSticky", type: "boolean", defaultValue: "false", note: "Kolom pertama tetap terlihat saat digulir ke samping." },
  { name: "getRowTone", type: '(row) => "info" | "success" | "warning" | "danger" | undefined', note: "Warna latar baris tertentu." },
  { name: "groupBy", type: "(row) => string", note: "Kelompokkan baris dengan nilai yang sama." },
  { name: "isLoading", type: "boolean", defaultValue: "false", note: "Tampilkan skeleton." },
  { name: "loadingRows", type: "number", defaultValue: "5", note: "Jumlah baris skeleton." },
  { name: "error, onRetry", type: "unknown, () => void", note: "Pesan gagal beserta tombol untuk mencoba lagi." },
  { name: "emptyState", type: "ReactNode", defaultValue: '"Belum ada data"', note: "Isi saat data kosong." },
  { name: "className", type: "string", note: "Class tambahan untuk pembungkus." },
];

const COLUMN_PROPS: DocPropsRow[] = [
  { name: "key", type: "string", note: "Nama field pada data. Untuk kolom tanpa field, isi nama unik. Wajib." },
  { name: "header", type: "ReactNode", note: "Judul kolom. Wajib." },
  { name: "cell", type: "(row, index) => ReactNode", defaultValue: "row[key]", note: 'Isi sel. Nilai kosong tampil sebagai "-".' },
  { name: "footer", type: "ReactNode | (rows) => ReactNode", note: "Isi baris ringkasan, mis. total." },
  { name: "align", type: '"left" | "center" | "right"', defaultValue: '"left"', note: "Pakai right untuk angka." },
  { name: "width", type: "number | string", note: 'Lebar kolom, mis. 120 atau "30%".' },
  { name: "hideBelow", type: '"sm" | "md" | "lg"', note: "Sembunyikan di layar yang lebih sempit dari ukuran ini." },
  { name: "isWrapped", type: "boolean", defaultValue: "false", note: "Izinkan teks panjang turun baris." },
];

type Order = {
  id: string;
  customer: string;
  city: string;
  status: "Lunas" | "Menunggu" | "Batal";
  items: number;
  total: number;
  note: string | null;
};

const ORDERS: Order[] = [
  { id: "INV-2041", customer: "Rani Kusuma", city: "Surakarta", status: "Lunas", items: 3, total: 1_250_000, note: null },
  { id: "INV-2042", customer: "Dimas Pratama", city: "Bandung", status: "Menunggu", items: 1, total: 480_000, note: "Kirim setelah tanggal 5, titipkan ke satpam jika rumah kosong." },
  { id: "INV-2043", customer: "Tika Ramadhani", city: "Surakarta", status: "Lunas", items: 6, total: 3_725_000, note: "Butuh faktur pajak." },
  { id: "INV-2044", customer: "Yoga Saputra", city: "Makassar", status: "Batal", items: 2, total: 640_000, note: null },
  { id: "INV-2045", customer: "Maya Lestari", city: "Bandung", status: "Lunas", items: 4, total: 2_100_000, note: null },
];

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

const sum = (rows: Order[], key: "items" | "total") => rows.reduce((result, row) => result + row[key], 0);

const STATUS_COLOR = { Lunas: "green", Menunggu: "yellow", Batal: "red" } as const;

const BASIC_COLUMNS: UITableColumn<Order>[] = [
  { key: "id", header: "Nomor" },
  { key: "customer", header: "Pelanggan" },
  { key: "city", header: "Kota" },
  { key: "items", header: "Barang", align: "right" },
];

const TOTAL_COLUMN: UITableColumn<Order> = {
  key: "total",
  header: "Total",
  align: "right",
  cell: (row) => formatRupiah(row.total),
};

const STATUS_COLUMN: UITableColumn<Order> = {
  key: "status",
  header: "Status",
  cell: (row) => <BaseBadge colorPalette={STATUS_COLOR[row.status]}>{row.status}</BaseBadge>,
};

const CUSTOM_COLUMNS: UITableColumn<Order>[] = [
  {
    key: "customer",
    header: "Pelanggan",
    cell: (row) => (
      <div className="flex items-center gap-3">
        <BaseAvatar name={row.customer} size="sm" />
        <div>
          <p className="font-medium">{row.customer}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.id}</p>
        </div>
      </div>
    ),
  },
  STATUS_COLUMN,
  { key: "note", header: "Catatan", isWrapped: true },
  TOTAL_COLUMN,
];

const SUMMARY_COLUMNS: UITableColumn<Order>[] = [
  { key: "id", header: "Nomor", footer: "Total" },
  { key: "customer", header: "Pelanggan" },
  { key: "items", header: "Barang", align: "right", footer: (rows) => sum(rows, "items") },
  { ...TOTAL_COLUMN, footer: (rows) => formatRupiah(sum(rows, "total")) },
];

const RESPONSIVE_COLUMNS: UITableColumn<Order>[] = [
  { key: "id", header: "Nomor" },
  { key: "customer", header: "Pelanggan" },
  { key: "city", header: "Kota", hideBelow: "lg" },
  { ...STATUS_COLUMN, hideBelow: "md" },
  TOTAL_COLUMN,
];

const TONE_COLUMNS = [...BASIC_COLUMNS.slice(0, 2), STATUS_COLUMN, TOTAL_COLUMN];

const LOGS = Array.from({ length: 30 }, (_, index) => ({
  id: index + 1,
  time: `${String(8 + Math.floor(index / 6)).padStart(2, "0")}:${String((index % 6) * 10).padStart(2, "0")}`,
  activity: ["Login", "Mengubah profil", "Mengunduh laporan"][index % 3],
  user: ORDERS[index % ORDERS.length]?.customer,
}));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const SALES = ["Surakarta", "Bandung", "Makassar"].map((branch, branchIndex) => ({
  branch,
  values: MONTHS.map((_, month) => 120 + ((branchIndex * 37 + month * 53) % 90)),
}));

const STYLES: { label: string; props: Partial<UITableProps<Order>> }[] = [
  { label: "isStriped", props: { isStriped: true } },
  { label: "isHoverable", props: { isHoverable: true } },
  { label: "hasColumnBorder", props: { hasColumnBorder: true } },
];

const SizeDemo = () => {
  const [size, setSize] = useState<"sm" | "md" | "lg">("sm");

  return (
    <>
      <div role="group" aria-label="Pilih ukuran" className="flex gap-2">
        {(["sm", "md", "lg"] as const).map((option) => (
          <BaseButton
            key={option}
            size="sm"
            variant={option === size ? "solid" : "outline"}
            aria-pressed={option === size}
            onClick={() => setSize(option)}
          >
            {option}
          </BaseButton>
        ))}
      </div>
      <UITable caption={`Ukuran ${size}`} columns={BASIC_COLUMNS} data={ORDERS.slice(0, 3)} rowKey="id" size={size} />
    </>
  );
};

const STATES = [
  { value: "loading", label: "Memuat" },
  { value: "empty", label: "Kosong" },
  { value: "custom", label: "Kosong, pesan sendiri" },
  { value: "error", label: "Gagal" },
  { value: "data", label: "Ada data" },
] as const;

const StateDemo = () => {
  const [state, setState] = useState<(typeof STATES)[number]["value"]>("loading");

  return (
    <>
      <div role="group" aria-label="Pilih kondisi" className="flex flex-wrap gap-2">
        {STATES.map(({ value, label }) => (
          <BaseButton
            key={value}
            size="sm"
            variant={value === state ? "solid" : "outline"}
            aria-pressed={value === state}
            onClick={() => setState(value)}
          >
            {label}
          </BaseButton>
        ))}
      </div>
      <UITable
        caption="Pesanan terbaru"
        columns={BASIC_COLUMNS}
        data={state === "data" ? ORDERS : []}
        rowKey="id"
        isLoading={state === "loading"}
        error={state === "error" ? new Error("Koneksi terputus") : undefined}
        onRetry={() => setState("data")}
        emptyState={
          state === "custom" ? (
            <BaseEmptyData title="Belum ada pesanan" description="Pesanan baru akan muncul di sini." />
          ) : undefined
        }
      />
    </>
  );
};

const ActionDemo = () => {
  const [orders, setOrders] = useState(ORDERS);

  return (
    <>
      <UITable
        caption="Kelola pesanan"
        data={orders}
        rowKey="id"
        columns={[
          ...BASIC_COLUMNS.slice(0, 2),
          STATUS_COLUMN,
          {
            key: "actions",
            header: <span className="sr-only">Aksi</span>,
            align: "right",
            cell: (row) => (
              <BaseButton
                size="xs"
                variant="outline"
                colorPalette="red"
                aria-label={`Hapus ${row.id}`}
                onClick={() => setOrders((current) => current.filter((order) => order.id !== row.id))}
              >
                Hapus
              </BaseButton>
            ),
          },
        ]}
      />
      {orders.length < ORDERS.length && (
        <BaseButton size="sm" variant="outline" onClick={() => setOrders(ORDERS)}>
          Kembalikan data
        </BaseButton>
      )}
    </>
  );
};

const CELL = "border border-gray-200 px-3 py-2 dark:border-white/10";
const HEAD_CELL = `${CELL} bg-gray-50 font-semibold dark:bg-white/5`;

const FEATURES: { need: string; basic: boolean }[] = [
  { need: "Menampilkan data singkat yang sudah siap", basic: true },
  { need: "Baris ringkasan atau pengelompokan", basic: true },
  { need: "Pencarian, urutan, dan filter", basic: false },
  { need: "Paginasi, termasuk dari server", basic: false },
  { need: "Centang baris dan aksi massal", basic: false },
  { need: "Export CSV atau PDF", basic: false },
];

export default function DocTableBasic() {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            Cukup isi <code>columns</code>, <code>data</code>, <code>rowKey</code>, dan <code>caption</code>. Sel
            mengambil nilai dari field yang namanya sama dengan <code>key</code>.
          </>
        }
        code={`import UITable, { type UITableColumn } from "@/components/shared/molecules/UITable";

type Order = { id: string; customer: string; city: string; items: number };

const columns: UITableColumn<Order>[] = [
  { key: "id", header: "Nomor" },
  { key: "customer", header: "Pelanggan" },
  { key: "city", header: "Kota" },
  { key: "items", header: "Barang", align: "right" },
];

<UITable caption="Pesanan terbaru" columns={columns} data={orders} rowKey="id" />`}
      >
        <UITable caption="Pesanan terbaru" columns={BASIC_COLUMNS} data={ORDERS} rowKey="id" />
      </DocExample>

      <DocExample
        title="2. Isi sel sendiri"
        description={
          <>
            Pakai <code>cell</code> untuk avatar, badge, atau format angka. Teks panjang bisa turun baris dengan{" "}
            <code>isWrapped</code>, dan nilai kosong tampil sebagai tanda strip.
          </>
        }
        code={`const columns: UITableColumn<Order>[] = [
  {
    key: "customer",
    header: "Pelanggan",
    cell: (row) => (
      <div className="flex items-center gap-3">
        <BaseAvatar name={row.customer} size="sm" />
        <span>{row.customer}</span>
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <BaseBadge colorPalette={STATUS_COLOR[row.status]}>{row.status}</BaseBadge>,
  },
  { key: "note", header: "Catatan", isWrapped: true },
  { key: "total", header: "Total", align: "right", cell: (row) => formatRupiah(row.total) },
];`}
      >
        <UITable caption="Pesanan dengan isi sel sendiri" columns={CUSTOM_COLUMNS} data={ORDERS} rowKey="id" />
      </DocExample>

      <DocExample
        title="3. Baris ringkasan"
        description={
          <>
            <code>footer</code> menerima teks, atau fungsi yang menghitung dari semua baris.
          </>
        }
        code={`const columns: UITableColumn<Order>[] = [
  { key: "id", header: "Nomor", footer: "Total" },
  { key: "customer", header: "Pelanggan" },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (row) => formatRupiah(row.total),
    footer: (rows) => formatRupiah(rows.reduce((sum, row) => sum + row.total, 0)),
  },
];`}
      >
        <UITable caption="Pesanan dengan total" columns={SUMMARY_COLUMNS} data={ORDERS} rowKey="id" />
      </DocExample>

      <DocExample
        title="4. Ukuran"
        description="Pakai sm untuk data yang padat, dan lg untuk tabel pendek yang perlu mudah dibaca."
        code={`<UITable size="sm" {...props} />
<UITable size="md" {...props} />  // default
<UITable size="lg" {...props} />`}
      >
        <SizeDemo />
      </DocExample>

      <DocExample
        title="5. Gaya"
        description="Ketiganya bisa digabung."
        code={`<UITable isStriped {...props} />
<UITable isHoverable {...props} />
<UITable hasColumnBorder {...props} />`}
      >
        <div className="grid gap-6 xl:grid-cols-3">
          {STYLES.map(({ label, props }) => (
            <UITable
              key={label}
              caption={label}
              columns={BASIC_COLUMNS.slice(0, 3)}
              data={ORDERS.slice(0, 4)}
              rowKey="id"
              size="sm"
              {...props}
            />
          ))}
        </div>
      </DocExample>

      <DocExample
        title="6. Judul kolom tetap terlihat"
        description={
          <>
            Isi <code>maxHeight</code>, lalu gulir isinya. Area tabel juga bisa digulir dengan keyboard.
          </>
        }
        code={`<UITable caption="Aktivitas hari ini" maxHeight={280} columns={columns} data={logs} rowKey="id" />`}
      >
        <UITable
          caption="Aktivitas hari ini"
          maxHeight={280}
          isCaptionHidden
          data={LOGS}
          rowKey="id"
          columns={[
            { key: "time", header: "Jam", width: 100 },
            { key: "user", header: "Pengguna" },
            { key: "activity", header: "Aktivitas" },
          ]}
        />
      </DocExample>

      <DocExample
        title="7. Kolom pertama tetap terlihat"
        description={
          <>
            Untuk tabel lebar. Gulir ke samping, dan nama cabangnya tetap di tempat berkat{" "}
            <code>isFirstColumnSticky</code>.
          </>
        }
        code={`<UITable
  caption="Penjualan per bulan (juta rupiah)"
  isFirstColumnSticky
  rowKey="branch"
  data={sales}
  columns={[
    { key: "branch", header: "Cabang" },
    ...MONTHS.map((month, index) => ({
      key: month,
      header: month,
      align: "right" as const,
      cell: (row: Sales) => row.values[index],
    })),
  ]}
/>`}
      >
        <UITable
          caption="Penjualan per bulan (juta rupiah)"
          isFirstColumnSticky
          rowKey="branch"
          data={SALES}
          columns={[
            { key: "branch", header: "Cabang" },
            ...MONTHS.map((month, index) => ({
              key: month,
              header: month,
              width: 110,
              align: "right" as const,
              cell: (row: (typeof SALES)[number]) => <span className="inline-block w-20">{row.values[index]}</span>,
            })),
          ]}
        />
      </DocExample>

      <DocExample
        title="8. Menyesuaikan layar kecil"
        description={
          <>
            Kolom yang kurang penting bisa disembunyikan dengan <code>hideBelow</code>. Kecilkan jendela untuk
            melihatnya: Kota hilang di bawah 1024px, lalu Status di bawah 768px.
          </>
        }
        code={`const columns: UITableColumn<Order>[] = [
  { key: "id", header: "Nomor" },
  { key: "customer", header: "Pelanggan" },
  { key: "city", header: "Kota", hideBelow: "lg" },
  { key: "status", header: "Status", hideBelow: "md" },
  { key: "total", header: "Total", align: "right" },
];`}
      >
        <UITable caption="Pesanan di layar kecil" columns={RESPONSIVE_COLUMNS} data={ORDERS} rowKey="id" />
      </DocExample>

      <DocExample
        title="9. Baris berkelompok"
        description={
          <>
            <code>groupBy</code> mengumpulkan baris yang nilainya sama. Datanya tidak perlu diurutkan dulu.
          </>
        }
        code={`<UITable groupBy={(order) => order.city} {...props} />`}
      >
        <UITable
          caption="Pesanan per kota"
          columns={TONE_COLUMNS}
          data={ORDERS}
          rowKey="id"
          groupBy={(order) => order.city}
        />
      </DocExample>

      <DocExample
        title="10. Menandai baris"
        description={
          <>
            Beri warna dengan <code>getRowTone</code>. Tetap tampilkan keterangannya sebagai teks, karena tidak semua
            orang bisa membedakan warnanya.
          </>
        }
        code={`<UITable
  getRowTone={(order) => {
    if (order.status === "Batal") return "danger";
    if (order.status === "Menunggu") return "warning";
  }}
  {...props}
/>`}
      >
        <UITable
          caption="Pesanan yang perlu perhatian"
          columns={TONE_COLUMNS}
          data={ORDERS}
          rowKey="id"
          getRowTone={({ status }) => (status === "Batal" ? "danger" : status === "Menunggu" ? "warning" : undefined)}
        />
      </DocExample>

      <DocExample
        title="11. Tombol aksi"
        description="Tambahkan kolom tanpa field. Beri aria-label yang menyebut barisnya, supaya setiap tombol bisa dibedakan pembaca layar."
        code={`{
  key: "actions",
  header: <span className="sr-only">Aksi</span>,
  align: "right",
  cell: (row) => (
    <BaseButton size="xs" aria-label={\`Hapus \${row.id}\`} onClick={() => remove(row.id)}>
      Hapus
    </BaseButton>
  ),
}`}
      >
        <ActionDemo />
      </DocExample>

      <DocExample
        title="12. Memuat, kosong, dan gagal"
        description="Hubungkan langsung dengan query. Pesan gagal dibedakan dari data kosong."
        code={`const { data = [], isLoading, error, refetch } = useOrders();

<UITable
  caption="Pesanan terbaru"
  columns={columns}
  data={data}
  rowKey="id"
  isLoading={isLoading}
  error={error}
  onRetry={() => refetch()}
  emptyState={<BaseEmptyData title="Belum ada pesanan" description="Pesanan baru akan muncul di sini." />}
/>`}
      >
        <StateDemo />
      </DocExample>

      <DocExample
        title="13. Sel gabungan dengan HTML biasa"
        description={
          <>
            Untuk judul bertingkat, tulis tabelnya langsung dengan <code>rowSpan</code> dan <code>colSpan</code>. Isi{" "}
            <code>scope</code> supaya pembaca layar tahu judul mana milik sel yang mana.
          </>
        }
        code={`<table>
  <caption>Nilai ujian</caption>
  <thead>
    <tr>
      <th rowSpan={2} scope="col">Nama</th>
      <th colSpan={2} scope="colgroup">Semester 1</th>
      <th colSpan={2} scope="colgroup">Semester 2</th>
    </tr>
    <tr>
      <th scope="col">Teori</th>
      <th scope="col">Praktik</th>
      <th scope="col">Teori</th>
      <th scope="col">Praktik</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Rani</th>
      <td>86</td><td>90</td><td>88</td><td>93</td>
    </tr>
  </tbody>
</table>`}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="pb-3 text-left font-semibold">Nilai ujian</caption>
            <thead>
              <tr>
                <th rowSpan={2} scope="col" className={`${HEAD_CELL} text-left`}>
                  Nama
                </th>
                {["Semester 1", "Semester 2"].map((semester) => (
                  <th key={semester} colSpan={2} scope="colgroup" className={`${HEAD_CELL} text-center`}>
                    {semester}
                  </th>
                ))}
              </tr>
              <tr>
                {["Teori", "Praktik", "Teori", "Praktik"].map((label, index) => (
                  <th key={index} scope="col" className={`${HEAD_CELL} text-right`}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { name: "Rani", scores: [86, 90, 88, 93] },
                { name: "Dimas", scores: [78, 84, 81, 87] },
              ].map(({ name, scores }) => (
                <tr key={name}>
                  <th scope="row" className={`${CELL} text-left font-medium`}>
                    {name}
                  </th>
                  {scores.map((score, index) => (
                    <td key={index} className={`${CELL} text-right tabular-nums`}>
                      {score}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DocExample>

      <DocExample
        title="14. Kapan memakai AppDataTable"
        description={
          <>
            <code>UITable</code> hanya menampilkan data. Kalau pengguna perlu mencari atau mengatur datanya, lihat{" "}
            <Link to="/documentations/table/datatable/client-side" className="font-medium underline">
              dokumentasi Datatable
            </Link>
            .
          </>
        }
        code={`import AppDataTable from "@/components/shared/organisms/AppDataTable";

<AppDataTable data={orders} columns={columns} rowKey="id" searchable sortable pagination />`}
      >
        <UITable
          caption="Perbandingan"
          isCaptionHidden
          data={FEATURES}
          rowKey="need"
          columns={[
            { key: "need", header: "Kebutuhan", isWrapped: true },
            { key: "component", header: "Komponen", cell: ({ basic }) => <code>{basic ? "UITable" : "AppDataTable"}</code> },
          ]}
        />
      </DocExample>

      <DocPropsTable caption="Props UITable" rows={PROPS} />
      <DocPropsTable caption="Isi UITableColumn" rows={COLUMN_PROPS} />
    </Stack>
  );
}
