import { ReactNode, useState } from "react";
import { Badge, Card, Stack, Table, Text } from "@chakra-ui/react";
import { useForm, useWatch } from "react-hook-form";
import axios from "axios";

import AppSelect2, {
  Select2Fetcher,
  Select2Option,
  Select2Value,
} from "@/components/shared/organisms/AppSelect2";

/* ================= DATA DEMO ================= */

const CITY_OPTIONS: Select2Option[] = [
  { label: "Jakarta", value: "jkt" },
  { label: "Bandung", value: "bdg" },
  { label: "Surabaya", value: "sby" },
  { label: "Yogyakarta", value: "yk" },
  { label: "Medan", value: "mdn" },
  { label: "Makassar", value: "mks" },
  { label: "Semarang", value: "smg" },
];

const TAG_OPTIONS: Select2Option[] = [
  { label: "React", value: "react" },
  { label: "TypeScript", value: "ts" },
  { label: "Zustand", value: "zustand" },
  { label: "TanStack Query", value: "tanstack-query" },
];

// Simulasi API: 87 user dengan pagination dan pencarian di sisi server
const DUMMY_USERS: Select2Option[] = Array.from({ length: 87 }, (_, i) => ({
  label: `User ${i + 1}`,
  value: i + 1,
}));

// Client terpisah untuk host eksternal, tanpa token dari `api`
const publicClient = axios.create({ timeout: 10000 });

const PROVINSI_OPTIONS: Select2Option[] = [
  { label: "Jawa Barat", value: "jabar" },
  { label: "Jawa Timur", value: "jatim" },
];

const fakeUserApi: Select2Fetcher = async ({ search, page, pageSize }) => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  const keyword = search.toLowerCase();
  const filtered = DUMMY_USERS.filter((u) =>
    u.label.toLowerCase().includes(keyword),
  );
  const start = (page - 1) * pageSize;
  return {
    options: filtered.slice(start, start + pageSize),
    hasMore: start + pageSize < filtered.length,
  };
};

/* ================= HELPERS ================= */

const summarize = (value: Select2Value) => {
  if (value === null) return "kosong";
  if (Array.isArray(value)) {
    return value.length ? value.map((v) => v.label).join(", ") : "kosong";
  }
  return value.label;
};

/** Satu bagian contoh: judul, deskripsi, demo langsung, lalu kode */
const Example = ({
  title,
  description,
  code,
  children,
}: {
  title: string;
  description: ReactNode;
  code: string;
  children: ReactNode;
}) => (
  <Card.Root>
    <Card.Header>
      <Card.Title>{title}</Card.Title>
      <Card.Description>{description}</Card.Description>
    </Card.Header>
    <Card.Body>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4">{children}</div>
        <pre className="overflow-x-auto rounded-lg bg-gray-100 p-4 text-xs leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    </Card.Body>
  </Card.Root>
);

/** Tabel referensi props */
const PROPS_ROWS: { name: string; type: string; description: string }[] = [
  { name: "label", type: "string", description: "Label di atas field" },
  { name: "helperText", type: "ReactNode", description: "Teks bantuan di bawah field" },
  { name: "error", type: "string", description: "Pesan error, field ditandai merah" },
  { name: "isRequired", type: "boolean", description: "Menampilkan tanda * di label" },
  { name: "placeholder", type: "string", description: "Teks saat belum ada pilihan" },
  { name: "options", type: "Select2Option[]", description: "Data statis. Dipakai jika fetcher tidak diisi" },
  { name: "fetcher", type: "(params) => Promise<{ options, hasMore }>", description: "Data dari API, dengan search dan halaman" },
  { name: "queryKey", type: "unknown[]", description: "Key cache react-query. Wajib unik per select AJAX" },
  { name: "pageSize", type: "number", description: "Jumlah item per halaman. Default 20" },
  { name: "debounceTime", type: "number", description: "Jeda pencarian AJAX dalam ms. Default 300" },
  { name: "multiple", type: "boolean", description: "Boleh memilih lebih dari satu item" },
  { name: "creatable", type: "boolean", description: "Tagging: buat item baru dengan mengetik lalu Enter" },
  { name: "formatCreateLabel", type: "(input) => string", description: "Teks opsi buat baru. Default: Tambah \"...\"" },
  { name: "searchable", type: "boolean", description: "Tampilkan kolom pencarian. Default true" },
  { name: "isClearable", type: "boolean", description: "Tombol hapus pilihan. Default true" },
  { name: "isDisabled", type: "boolean", description: "Nonaktifkan field" },
  { name: "value / onChange", type: "Select2Value", description: "Mode terkontrol. Value: Option, Option[], atau null" },
  { name: "defaultValue", type: "Select2Value", description: "Nilai awal untuk mode tidak terkontrol" },
  { name: "name / control", type: "string / Control", description: "Hubungkan dengan react-hook-form" },
];

/* ================= PAGE ================= */

const DocFormSelect2 = () => {
  const [city, setCity] = useState<Select2Value>(null);
  const [user, setUser] = useState<Select2Value>(null);
  const [extUser, setExtUser] = useState<Select2Value>(null);
  const [fiturUser, setFiturUser] = useState<Select2Value>(null);
  const [provinsi, setProvinsi] = useState<Select2Value>(null);
  const [kota, setKota] = useState<Select2Value>(null);
  const [tags, setTags] = useState<Select2Value>([]);

  // Contoh react-hook-form
  const { control, watch } = useForm<{ city: Select2Value; tags: Select2Value }>({
    defaultValues: { city: null, tags: [] },
  });
  const watchedTags = useWatch({ control, name: "tags" });

  // Log onChange: setiap perubahan dicatat beserta waktunya
  const [changeLog, setChangeLog] = useState<
    { id: number; time: string; summary: string; payload: string }[]
  >([]);

  const handleCityChange = (next: Select2Value) => {
    setCity(next);
    setChangeLog((prev) =>
      [
        {
          id: Date.now() + Math.random(),
          time: new Date().toLocaleTimeString("id-ID"),
          summary: summarize(next),
          payload: JSON.stringify(next),
        },
        ...prev,
      ].slice(0, 6),
    );
  };

  return (
    <Stack gap={6}>
      {/* ───── Ringkasan ───── */}
      <Card.Root>
        <Card.Header>
          <Card.Title>AppSelect2</Card.Title>
          <Card.Description>
            Select gaya Select2 untuk data statis maupun dari API. Mendukung pencarian,
            infinite scroll per halaman, tagging, multi-select, dan react-hook-form.
          </Card.Description>
        </Card.Header>
        <Card.Body>
          <div className="flex flex-wrap gap-2">
            <Badge colorPalette="blue">Statis</Badge>
            <Badge colorPalette="blue">AJAX</Badge>
            <Badge colorPalette="blue">Pencarian</Badge>
            <Badge colorPalette="blue">Infinite scroll</Badge>
            <Badge colorPalette="blue">Tagging</Badge>
            <Badge colorPalette="blue">Multi</Badge>
            <Badge colorPalette="blue">react-hook-form</Badge>
          </div>
          <Text fontSize="sm" color="gray.600" mt={4}>
            Import: <code>{`import AppSelect2 from "@/components/shared/organisms/AppSelect2";`}</code>
          </Text>
        </Card.Body>
      </Card.Root>

      {/* ───── 1. Statis ───── */}
      <Example
        title="1. Select statis"
        description="Data dari array options. Pencarian dilakukan langsung di client."
        code={`const CITY_OPTIONS = [
  { label: "Jakarta", value: "jkt" },
  { label: "Bandung", value: "bdg" },
  // ...
];

const [city, setCity] = useState<Select2Value>(null);

<AppSelect2
  label="Kota"
  placeholder="Pilih kota"
  options={CITY_OPTIONS}
  value={city}
  onChange={setCity}
/>`}
      >
        <AppSelect2
          label="Kota"
          placeholder="Pilih kota"
          options={CITY_OPTIONS}
          value={city}
          onChange={setCity}
          helperText="Ketik untuk mencari"
        />
        <Text fontSize="sm" color="gray.500">
          Nilai: <code>{summarize(city)}</code>
        </Text>
      </Example>

      {/* ───── 2. AJAX + infinite scroll ───── */}
      <Example
        title="2. AJAX dengan infinite scroll dan pencarian"
        description="Data dari API lewat fetcher. Halaman berikutnya dimuat saat daftar di-scroll sampai bawah. Pencarian dikirim ke server dengan debounce."
        code={`<AppSelect2
  label="User"
  placeholder="Cari user..."
  pageSize={20}
  queryKey={["users"]}
  fetcher={async ({ search, page, pageSize }) => {
    const { data } = await api.get("/cms/users", {
      params: { q: search, page, limit: pageSize },
    });
    return {
      options: data.items.map((u) => ({ label: u.name, value: u.id })),
      hasMore: data.hasMore,
    };
  }}
  value={user}
  onChange={setUser}
/>`}
      >
        <AppSelect2
          label="User"
          placeholder="Cari user..."
          fetcher={fakeUserApi}
          queryKey={["docs-select2-users"]}
          pageSize={20}
          value={user}
          onChange={setUser}
          helperText="Scroll ke bawah untuk memuat halaman berikutnya"
        />
        <Text fontSize="sm" color="gray.500">
          Nilai: <code>{summarize(user)}</code>
        </Text>
      </Example>

      {/* ───── 3. Multi + tagging ───── */}
      <Example
        title="3. Multi dengan tagging"
        description="Pilih beberapa item. Dengan creatable, user bisa membuat item baru dengan mengetik lalu menekan Enter."
        code={`<AppSelect2
  label="Tags"
  placeholder="Pilih atau ketik lalu Enter"
  multiple
  creatable
  options={TAG_OPTIONS}
  value={tags}
  onChange={setTags}
/>

// Hasil: [{ label: "React", value: "react" }, { label: "Baru", value: "Baru" }]`}
      >
        <AppSelect2
          label="Tags"
          placeholder="Pilih atau ketik lalu Enter"
          multiple
          creatable
          options={TAG_OPTIONS}
          value={tags}
          onChange={setTags}
        />
        <Text fontSize="sm" color="gray.500">
          Nilai: <code>{summarize(tags)}</code>
        </Text>
      </Example>

      {/* ───── 4. react-hook-form ───── */}
      <Example
        title="4. Dengan react-hook-form"
        description="Cukup beri name dan control. Validasi, error, dan nilai dikelola oleh react-hook-form."
        code={`const { control } = useForm({
  defaultValues: { city: null, tags: [] },
});

<AppSelect2 name="city" control={control} label="Kota" options={CITY_OPTIONS} isRequired />
<AppSelect2 name="tags" control={control} label="Tags" multiple creatable options={TAG_OPTIONS} />`}
      >
        <AppSelect2
          name="city"
          control={control}
          label="Kota"
          options={CITY_OPTIONS}
          isRequired
          error={undefined}
        />
        <AppSelect2
          name="tags"
          control={control}
          label="Tags"
          multiple
          creatable
          options={TAG_OPTIONS}
        />
        <Text fontSize="sm" color="gray.500">
          Nilai tags: <code>{summarize(watchedTags ?? [])}</code>
        </Text>
        <Text fontSize="xs" color="gray.400">
          Nilai form lengkap: <code>{JSON.stringify(watch())}</code>
        </Text>
      </Example>

      {/* ───── 5. onChange ───── */}
      <Example
        title="5. Menangani onChange"
        description={
          <>
            <code>onChange</code> dipanggil setiap pilihan berubah, termasuk saat item dihapus atau dibersihkan.
            Nilainya berupa <code>Option</code> (single), <code>Option[]</code> (multi), atau <code>null</code> (kosong).
          </>
        }
        code={`const [city, setCity] = useState<Select2Value>(null);

<AppSelect2
  label="Kota"
  options={CITY_OPTIONS}
  value={city}
  onChange={(next) => {
    setCity(next);

    if (next === null) {
      // pilihan dihapus / clear
    } else if (Array.isArray(next)) {
      // multi: next berisi semua pilihan saat ini
    } else {
      // single: next = { label, value, ...data tambahan }
      console.log(next.value);
    }
  }}
/>

// Contoh payload:
// single: { "label": "Bandung", "value": "bdg" }
// clear : null`}
      >
        <AppSelect2
          label="Kota"
          placeholder="Pilih kota"
          options={CITY_OPTIONS}
          value={city}
          onChange={handleCityChange}
        />
        <div className="rounded-lg border border-gray-200">
          <div className="border-b border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Log onChange (terbaru di atas)
          </div>
          {changeLog.length === 0 ? (
            <Text fontSize="sm" color="gray.400" p={3}>
              Belum ada perubahan. Pilih kota untuk melihat log.
            </Text>
          ) : (
            <ul className="max-h-56 divide-y divide-gray-100 overflow-y-auto text-xs">
              {changeLog.map((entry) => (
                <li key={entry.id} className="px-3 py-2">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-gray-700">{entry.summary}</span>
                    <span className="text-gray-400">{entry.time}</span>
                  </div>
                  <code className="break-all text-gray-500">{entry.payload}</code>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Example>

      {/* ───── Fitur lanjutan ───── */}
      <Example
        title="Fitur lanjutan"
        description={
          <>
            <code>minSearchLength</code> menunda pencarian sampai karakter cukup. <code>filterLocally</code> menyaring
            hasil AJAX di browser. <code>formatOptionLabel</code> mengubah tampilan opsi. <code>initialLabel</code>{" "}
            memberi label untuk nilai berupa id. Select dependen memakai <code>enabled</code> dan <code>resetOn</code>.
          </>
        }
        code={`// Pencarian mulai setelah 3 karakter, hasil disaring di browser
<AppSelect2
  label="User"
  fetcher={fakeUserApi}
  minSearchLength={3}
  filterLocally
  queryKey={["users"]}
  formatOptionLabel={(o) => \`👤 \${o.label}\`}
  value={user}
  onChange={setUser}
/>

// Nilai berupa id saja (mis. dari database)
<AppSelect2 options={CITY_OPTIONS} value="bdg" initialLabel="Bandung" />

// Select dependen: kota aktif setelah provinsi dipilih, dan direset saat provinsi berubah
<AppSelect2 label="Provinsi" options={PROVINSI_OPTIONS} value={provinsi} onChange={setProvinsi} />
<AppSelect2
  label="Kota"
  options={CITY_OPTIONS}
  enabled={!!provinsi}
  resetOn={provinsi?.value}
  value={kota}
  onChange={setKota}
/>`}
      >
        <AppSelect2
          label="User (cari min. 3 karakter)"
          placeholder="Ketik minimal 3 karakter"
          fetcher={fakeUserApi}
          minSearchLength={3}
          filterLocally
          queryKey={["docs-select2-fitur"]}
          formatOptionLabel={(option) => `👤 ${option.label}`}
          value={fiturUser}
          onChange={setFiturUser}
        />
        <AppSelect2
          label="Kota (initialLabel)"
          options={CITY_OPTIONS}
          value="bdg"
          initialLabel="Bandung"
          onChange={() => undefined}
        />
        <AppSelect2
          label="Provinsi"
          placeholder="Pilih provinsi"
          options={PROVINSI_OPTIONS}
          value={provinsi}
          onChange={setProvinsi}
        />
        <AppSelect2
          label="Kota (dependen)"
          placeholder={provinsi ? "Pilih kota" : "Pilih provinsi dulu"}
          options={CITY_OPTIONS}
          enabled={!!provinsi}
          resetOn={provinsi?.value}
          value={kota}
          onChange={setKota}
        />
      </Example>

      {/* ───── Mode endpoint ───── */}
      <Example
        title="Mode endpoint (tanpa fetcher)"
        description={
          <>
            Cukup isi <code>endpoint</code> dan pemetaan field. Komponen memanggil endpoint lewat instance{" "}
            <code>api</code>, dengan pencarian, pagination, dan infinite scroll otomatis. Prop <code>fetcher</code>{" "}
            tetap bisa dipakai dan diprioritaskan jika diisi.
          </>
        }
        code={`// Endpoint internal (ikut mengirim token dari instance api)
<AppSelect2
  label="User"
  endpoint="/cms/users"
  labelKey="name"            // field untuk label
  valueKey="id"              // field untuk value
  listPath="data.items"      // lokasi array di response (default: response itu sendiri)
  hasMorePath="data.hasMore" // opsional; default: panjang data >= pageSize
  searchParam="q"            // default "search"
  params={{ status: "active" }}
  value={user}
  onChange={setUser}
/>

// Endpoint eksternal: pakai client sendiri agar token tidak ikut terkirim
const publicClient = axios.create({ timeout: 10000 });

<AppSelect2
  label="User (jsonplaceholder.org)"
  endpoint="https://jsonplaceholder.typicode.com/users"
  client={publicClient}
  labelKey="email"
  valueKey="id"
  pageSize={50}
  value={extUser}
  onChange={setExtUser}
/>`}
      >
        <AppSelect2
          label="User (jsonplaceholder.org)"
          placeholder="Pilih user"
          endpoint="https://jsonplaceholder.typicode.com/users"
          client={publicClient}
          labelKey="email"
          valueKey="id"
          pageSize={50}
          value={extUser}
          onChange={setExtUser}
          helperText="Endpoint ini tidak memfilter pencarian; pageSize 50 mencegah pemuatan ulang halaman"
        />
        <Text fontSize="sm" color="gray.500">
          Nilai: <code>{summarize(extUser)}</code>
        </Text>
      </Example>

      {/* ───── Lebar field ───── */}
      <Example
        title="Lebar field (className)"
        description={
          <>
            Default-nya <code>w-full</code>. Atur lebar dengan prop <code>className</code> dari parent.
            Jika memakai <code>className</code>, class <code>w-full</code> tidak ikut; tulis manual bila dibutuhkan.
          </>
        }
        code={`{/* default: w-full */}
<AppSelect2 label="Kota" options={CITY_OPTIONS} />

{/* lebar custom */}
<AppSelect2 label="Kota" options={CITY_OPTIONS} className="w-52" />

{/* full width + class lain */}
<AppSelect2 label="Kota" options={CITY_OPTIONS} className="w-full max-w-md" />`}
      >
        <AppSelect2 label="Default (w-full)" placeholder="Pilih kota" options={CITY_OPTIONS} />
        <AppSelect2
          label="Custom (w-52)"
          placeholder="Pilih kota"
          options={CITY_OPTIONS}
          className="w-52"
        />
        <AppSelect2
          label="Full dengan max-w-md"
          placeholder="Pilih kota"
          options={CITY_OPTIONS}
          className="w-full max-w-md"
        />
      </Example>

      {/* ───── 6. Disabled & error ───── */}
      <Example
        title="5. Disabled dan error"
        description="Field nonaktif tidak bisa dibuka. Pesan error ditampilkan di bawah field."
        code={`<AppSelect2 label="Kota" options={CITY_OPTIONS} isDisabled />
<AppSelect2 label="Kota" options={CITY_OPTIONS} error="Kota wajib dipilih" />`}
      >
        <AppSelect2 label="Kota (disabled)" options={CITY_OPTIONS} isDisabled />
        <AppSelect2 label="Kota" options={CITY_OPTIONS} error="Kota wajib dipilih" />
      </Example>

      {/* ───── Props ───── */}
      <Card.Root>
        <Card.Header>
          <Card.Title>Referensi props</Card.Title>
        </Card.Header>
        <Card.Body>
          <Table.Root size="sm" variant="outline">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader>Prop</Table.ColumnHeader>
                <Table.ColumnHeader>Tipe</Table.ColumnHeader>
                <Table.ColumnHeader>Keterangan</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {PROPS_ROWS.map((row) => (
                <Table.Row key={row.name}>
                  <Table.Cell><code>{row.name}</code></Table.Cell>
                  <Table.Cell><code>{row.type}</code></Table.Cell>
                  <Table.Cell>{row.description}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </Card.Body>
      </Card.Root>

      {/* ───── Catatan ───── */}
      <Card.Root>
        <Card.Header>
          <Card.Title>Catatan penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
            <li><code>queryKey</code> harus unik untuk setiap select AJAX, karena dipakai sebagai key cache react-query.</li>
            <li>Bentuk data dari <code>fetcher</code> wajib <code>{"{ options, hasMore }"}</code>. <code>hasMore</code> menentukan apakah halaman berikutnya diminta.</li>
            <li>Nilai yang dikirim ke <code>onChange</code> berupa objek option utuh. Data tambahan dari API ikut terbawa.</li>
            <li>Tagging membuat option dengan <code>value</code> sama dengan teks yang diketik. Simpan ke server sesuai kebutuhan.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocFormSelect2;
