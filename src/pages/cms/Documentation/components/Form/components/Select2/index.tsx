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
  const [tags, setTags] = useState<Select2Value>([]);

  // Contoh react-hook-form
  const { control, watch } = useForm<{ city: Select2Value; tags: Select2Value }>({
    defaultValues: { city: null, tags: [] },
  });
  const watchedTags = useWatch({ control, name: "tags" });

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

      {/* ───── 5. Disabled & error ───── */}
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
