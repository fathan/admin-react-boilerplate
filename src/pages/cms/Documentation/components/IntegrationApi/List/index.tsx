import { useEffect, useRef, useState } from "react";
import { Input, NativeSelect, Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import AppDataTable from "@/components/shared/organisms/AppDataTable";
import { useUsers } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { UserRoleBadge, UserStatusBadge } from "@/pages/cms/Users/components/UserBadges";
import { toListParams } from "@/types/api.types";
import { createColumns } from "@/types/createColumns";
import type { ServerSideParams, TableFilter } from "@/types/datatable.types";
import type { User } from "@/types/user.types";
import { DemoUserTable } from "../Shared/DemoUserTable";
import { firstPage } from "../Shared/demoData";
import { MockNotice } from "../Shared/MockNotice";
import { RequestLogPanel, useRequestLog } from "../Shared/RequestLog";
import { StateChips } from "../Shared/StateChips";

/* ================= DATA ================= */

const isUserListRequest = (config: { url?: string; method?: string }) =>
  config.method === "get" && config.url === "/cms/users";

const SORT_OPTIONS = [
  { label: "Tanpa urutan", value: "" },
  { label: "Nama A-Z", value: "name:asc" },
  { label: "Nama Z-A", value: "name:desc" },
  { label: "Bergabung terbaru", value: "join_date:desc" },
  { label: "Skor tertinggi", value: "score:desc" },
];

const PARAM_ROWS: DocPropsRow[] = [
  { name: "page", type: "number", note: "Halaman yang diminta, mulai dari 1. Dikirim sebagai page." },
  { name: "pageSize", type: "number", note: "Jumlah baris per halaman. Dikirim sebagai per_page." },
  { name: "search", type: "string", note: 'Kata kunci. String kosong tidak dikirim. Dikirim sebagai search.' },
  { name: "sorting", type: "SortingState", note: "[{ id: \"name\", desc: false }]. Kolom pertama dikirim sebagai sort_by dan sort_dir (asc/desc)." },
  { name: "filters", type: "Record<string, string>", defaultValue: "-", note: "Opsional. Setiap key dikirim apa adanya, mis. { role: \"admin\" } menjadi role=admin." },
];

const RESULT_ROWS: DocPropsRow[] = [
  { name: "data", type: "ApiResponse<PaginatedData<User>>", note: "Response terakhir. Saat ganti halaman, data lama tetap ada sampai data baru datang (keepPreviousData)." },
  { name: "isLoading", type: "boolean", note: "true hanya saat belum ada data sama sekali. Pakai untuk skeleton atau spinner awal." },
  { name: "isFetching", type: "boolean", note: "true setiap kali request berjalan, termasuk ganti halaman dan refetch. Pakai untuk indikator kecil." },
  { name: "isPlaceholderData", type: "boolean", note: "true jika yang tampil masih data halaman sebelumnya." },
  { name: "error", type: "ApiError | null", note: "Error terakhir. Tampilkan dengan UIErrorState." },
  { name: "refetch", type: "() => Promise", note: "Muat ulang dengan params yang sama, mis. untuk tombol coba lagi." },
];

const OPTION_ROWS: DocPropsRow[] = [
  { name: "queryKey", type: "userKeys.list(params)", note: "Setiap kombinasi params punya cache sendiri." },
  { name: "placeholderData", type: "keepPreviousData", note: "Tabel tidak berkedip kosong saat pindah halaman." },
  { name: "staleTime", type: "number", defaultValue: "30_000", note: "Data dianggap masih baru selama 30 detik. Kembali ke halaman yang sama dalam waktu itu tidak memicu request." },
  { name: "refetchOnWindowFocus", type: "boolean", defaultValue: "false", note: "Tidak memuat ulang saat tab browser kembali aktif." },
  { name: "retry", type: "lib/queryClient.ts", note: "Error jaringan dan 5xx dicoba ulang 2 kali. Error 4xx tidak." },
];

const columns = createColumns<User>({
  id: { header: "ID", size: 50 },
  name: { header: "Nama" },
  email: { header: "Email" },
  role: { header: "Role", size: 110, cell: ({ row }) => <UserRoleBadge role={row.original.role} /> },
  status: { header: "Status", size: 100, cell: ({ row }) => <UserStatusBadge status={row.original.status} /> },
});

const ROLE_OPTIONS = [
  { label: "Admin", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "Viewer", value: "viewer" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const filters: TableFilter[] = [
  { key: "role", label: "Role", type: "select", options: ROLE_OPTIONS },
  { key: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
];

/* ================= CONTOH KECIL ================= */

/** 1. Paling sederhana: params tetap, tiga keadaan ditangani. */
const BasicListExample = () => {
  const { data, isLoading, error, refetch } = useUsers(firstPage(3));

  if (isLoading) return <BaseLoaderSpiner centered label="Memuat user..." />;
  if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  return <DemoUserTable emptyText="Belum ada user." users={data?.data.data ?? []} />;
};

type SelectFieldProps = {
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
};

const SelectField = ({ label, value, options, onChange }: SelectFieldProps) => (
  <label className="flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400">
    {label}
    <NativeSelect.Root size="sm">
      <NativeSelect.Field value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  </label>
);

/** 2. Pagination, search (debounce), sort, dan filter dalam satu state params. */
const InteractiveListExample = () => {
  const [params, setParams] = useState<ServerSideParams>({ ...firstPage(5), filters: {} });
  const [searchInput, setSearchInput] = useState("");

  // Contoh lain di halaman ini juga memanggil GET /cms/users, jadi hanya request dengan params demo ini yang dicatat.
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const { entries } = useRequestLog({
    limit: 4,
    match: (config) =>
      isUserListRequest(config) && JSON.stringify(config.params) === JSON.stringify(toListParams(paramsRef.current)),
  });

  // Debounce: request baru dikirim 400 ms setelah user berhenti mengetik.
  useEffect(() => {
    const timer = setTimeout(() => {
      setParams((previous) => (previous.search === searchInput ? previous : { ...previous, search: searchInput, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, error, isLoading, isFetching, isPlaceholderData, refetch } = useUsers(params);
  const meta = data?.data.meta;
  const lastPage = meta?.last_page ?? 1;

  const sortValue = params.sorting[0] ? `${params.sorting[0].id}:${params.sorting[0].desc ? "desc" : "asc"}` : "";

  const setSort = (value: string) => {
    const [id, direction] = value.split(":");
    setParams((previous) => ({ ...previous, page: 1, sorting: id ? [{ id, desc: direction === "desc" }] : [] }));
  };

  /** Filter kosong dihapus dari objek supaya tidak terkirim sebagai `role=`. */
  const setFilter = (key: string, value: string) => {
    setParams((previous) => {
      const { [key]: _removed, ...rest } = previous.filters ?? {};
      return { ...previous, page: 1, filters: value ? { ...rest, [key]: value } : rest };
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <label className="col-span-2 flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400 md:col-span-1">
          Cari nama/email
          <Input
            placeholder="mis. budi"
            size="sm"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </label>
        <SelectField
          label="Role"
          options={[{ label: "Semua", value: "" }, ...ROLE_OPTIONS]}
          value={params.filters?.["role"] ?? ""}
          onChange={(value) => setFilter("role", value)}
        />
        <SelectField
          label="Status"
          options={[{ label: "Semua", value: "" }, ...STATUS_OPTIONS]}
          value={params.filters?.["status"] ?? ""}
          onChange={(value) => setFilter("status", value)}
        />
        <SelectField label="Urutkan" options={SORT_OPTIONS} value={sortValue} onChange={setSort} />
        <SelectField
          label="Per halaman"
          options={[5, 10, 25].map((size) => ({ label: String(size), value: String(size) }))}
          value={String(params.pageSize)}
          onChange={(value) => setParams((previous) => ({ ...previous, page: 1, pageSize: Number(value) }))}
        />
      </div>

      <StateChips values={{ isLoading, isFetching, isPlaceholderData, page: params.page, total: meta?.total }} />

      {isLoading ? (
        <BaseLoaderSpiner centered label="Memuat user..." />
      ) : error ? (
        <UIErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <DemoUserTable dimmed={isPlaceholderData} emptyText="Tidak ada user yang cocok." users={data?.data.data ?? []} />
      )}

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <BaseButton
          disabled={params.page <= 1}
          size="sm"
          variant="outline"
          onClick={() => setParams((previous) => ({ ...previous, page: previous.page - 1 }))}
        >
          Sebelumnya
        </BaseButton>
        <span className="text-gray-600 dark:text-gray-400">
          Halaman {params.page} dari {lastPage}
          {meta && ` · baris ${meta.from}-${meta.to} dari ${meta.total}`}
        </span>
        <BaseButton
          disabled={params.page >= lastPage || isPlaceholderData}
          size="sm"
          variant="outline"
          onClick={() => setParams((previous) => ({ ...previous, page: previous.page + 1 }))}
        >
          Berikutnya
        </BaseButton>
      </div>

      <RequestLogPanel
        emptyText="Ubah halaman, pencarian, filter, atau urutan untuk melihat request-nya."
        entries={entries}
      />
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Kembali ke halaman yang baru dibuka dalam 30 detik tidak menambah request baru: datanya diambil dari cache
        (staleTime).
      </p>
    </div>
  );
};

/** 3. Contoh params di atas setelah diubah oleh toListParams. */
const ToListParamsExample = () => {
  const params: ServerSideParams = {
    page: 2,
    pageSize: 10,
    search: "budi",
    sorting: [{ id: "name", desc: true }],
    filters: { role: "admin", join_date_from: "2026-01-01" },
  };

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">ServerSideParams (state tabel)</span>
        <pre className="overflow-x-auto rounded-lg bg-gray-50 p-3 text-xs dark:bg-white/5">{JSON.stringify(params, null, 2)}</pre>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">toListParams(params) → query API</span>
        <pre className="overflow-x-auto rounded-lg bg-gray-50 p-3 text-xs dark:bg-white/5">
          {JSON.stringify(toListParams(params), null, 2)}
        </pre>
      </div>
    </div>
  );
};

/** 4. Server-side AppDataTable: tabel mengurus UI, hook mengurus data. */
const DataTableExample = () => {
  const [params, setParams] = useState<ServerSideParams>(firstPage(10));
  const { data, error, isFetching, refetch } = useUsers(params);

  return (
    <AppDataTable<User>
      pagination
      searchable
      serverSide
      sortable
      columns={columns}
      data={data?.data.data ?? []}
      defaultPageSize={10}
      error={error}
      filters={filters}
      loading={isFetching}
      pageSizeOptions={[10, 25, 50]}
      rowKey="id"
      searchPlaceholder="Cari nama atau email..."
      totalRows={data?.data.meta.total ?? 0}
      onParamsChange={setParams}
      onRetry={() => void refetch()}
    />
  );
};

/* ================= HALAMAN ================= */

const DocIntegrationApiList = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Pemakaian dasar useUsers"
      description={
        <>
          <code>useUsers(params)</code> langsung mengambil data saat komponen tampil. Tangani tiga keadaan secara
          berurutan: memuat, gagal, lalu data (termasuk data kosong).
        </>
      }
      code={`import { useUsers } from "@/hooks/api/users";

const UserList = () => {
  const { data, isLoading, error, refetch } = useUsers({
    page: 1,
    pageSize: 3,
    search: "",
    sorting: [],
  });

  if (isLoading) return <BaseLoaderSpiner centered label="Memuat user..." />;
  if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  const users = data?.data.data ?? [];
  if (users.length === 0) return <BaseEmptyData title="Belum ada user" />;

  return (
    <ul>
      {users.map((user) => <li key={user.id}>{user.name}</li>)}
    </ul>
  );
};`}
    >
      <BasicListExample />
    </DocExample>

    <DocExample
      title="2. Pagination, pencarian, urutan, dan filter"
      description={
        <>
          Simpan semua parameter dalam satu state <code>params</code>. Setiap kali <code>params</code> berubah,{" "}
          <code>useUsers</code> otomatis meminta data baru. Kembalikan <code>page</code> ke 1 setiap kali pencarian,
          filter, atau urutan berubah. Panel di bawah menampilkan URL yang benar-benar dikirim.
        </>
      }
      code={`const [params, setParams] = useState<ServerSideParams>({
  page: 1,
  pageSize: 5,
  search: "",
  sorting: [],
  filters: {},
});
const [searchInput, setSearchInput] = useState("");

// Debounce: kirim pencarian 400 ms setelah user berhenti mengetik
useEffect(() => {
  const timer = setTimeout(() => {
    setParams((prev) => ({ ...prev, search: searchInput, page: 1 }));
  }, 400);
  return () => clearTimeout(timer);
}, [searchInput]);

const { data, isLoading, isFetching, isPlaceholderData } = useUsers(params);
const meta = data?.data.meta;

// Pagination
setParams((prev) => ({ ...prev, page: prev.page + 1 }));

// Urutan: GET /cms/users?sort_by=name&sort_dir=desc
setParams((prev) => ({ ...prev, page: 1, sorting: [{ id: "name", desc: true }] }));

// Filter: GET /cms/users?role=admin&status=active
setParams((prev) => ({ ...prev, page: 1, filters: { role: "admin", status: "active" } }));

// Tombol berikutnya: jangan aktif saat masih menampilkan data halaman lama
<Button disabled={params.page >= (meta?.last_page ?? 1) || isPlaceholderData}>Berikutnya</Button>

// Redupkan tabel saat data halaman baru sedang dimuat
<Table className={isPlaceholderData ? "opacity-50" : ""} />`}
    >
      <InteractiveListExample />
    </DocExample>

    <DocExample
      title="3. toListParams: dari state tabel ke query API"
      description={
        <>
          <code>useUsers</code> menerima <code>ServerSideParams</code> (format tabel), lalu mengubahnya menjadi{" "}
          <code>ListParams</code> (format Laravel) dengan <code>toListParams</code>. Nilai kosong menjadi{" "}
          <code>undefined</code> dan tidak ikut dikirim.
        </>
      }
      code={`// types/api.types.ts
export function toListParams(params: ServerSideParams): ListParams {
  const sortCol = params.sorting[0];

  return {
    ...params.filters,
    page: params.page,
    per_page: params.pageSize,
    search: params.search || undefined,
    sort_by: sortCol?.id,
    sort_dir: sortCol ? (sortCol.desc ? "desc" : "asc") : undefined,
  };
}

// Hasil URL:
// GET /cms/users?role=admin&join_date_from=2026-01-01&page=2&per_page=10&search=budi&sort_by=name&sort_dir=desc`}
    >
      <ToListParamsExample />
      <DocPropsTable caption="Isi ServerSideParams" rows={PARAM_ROWS} />
    </DocExample>

    <DocExample
      title="4. Dipakai bersama AppDataTable (server-side)"
      description={
        <>
          Pola yang dipakai di halaman Users. Dengan <code>serverSide</code>, tabel tidak memotong atau mengurutkan
          data sendiri: setiap perubahan pencarian, filter, urutan, atau halaman dikirim lewat{" "}
          <code>onParamsChange</code>, lalu <code>useUsers</code> mengambil data yang sesuai.
        </>
      }
      code={`const [params, setParams] = useState<ServerSideParams>({
  page: 1, pageSize: 10, search: "", sorting: [],
});
const { data, error, isFetching, refetch } = useUsers(params);

<AppDataTable<User>
  serverSide
  searchable
  sortable
  pagination
  rowKey="id"
  columns={columns}
  filters={filters}
  data={data?.data.data ?? []}
  totalRows={data?.data.meta.total ?? 0}
  loading={isFetching}
  error={error}
  onRetry={() => void refetch()}
  onParamsChange={setParams}
  defaultPageSize={10}
  pageSizeOptions={[10, 25, 50]}
/>`}
    >
      <DataTableExample />
    </DocExample>

    <DocExample
      title="5. Nilai kembalian dan opsi useUsers"
      description="Yang paling sering dipakai dari hasil useUsers, dan opsi yang sudah diatur di dalam hook."
      code={`// hooks/api/users/queries.ts
export function useUsers(params: ServerSideParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userService.list(toListParams(params)),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });
}

// isLoading vs isFetching
{isLoading && <Skeleton />}            // pertama kali, belum ada data
{isFetching && !isLoading && <Spinner size="xs" />} // memuat ulang di belakang layar`}
    >
      <DocPropsTable caption="Nilai yang dikembalikan" rows={RESULT_ROWS} />
      <DocPropsTable caption="Opsi di dalam hook" rows={OPTION_ROWS} />
    </DocExample>
  </Stack>
);

export default DocIntegrationApiList;
