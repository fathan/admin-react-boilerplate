import { Fragment } from "react";
import { Stack } from "@chakra-ui/react";
import { ArrowDown, ArrowRight } from "lucide-react";

import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import { useUsers } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { firstPage } from "../Shared/demoData";
import { JsonPreview } from "../Shared/JsonPreview";
import { IS_MOCK_API, MockNotice } from "../Shared/MockNotice";

/* ================= DATA ================= */

const LAYERS = [
  {
    name: "Komponen / Halaman",
    path: "pages/cms/Users/List",
    job: "Panggil hook, lalu tampilkan loading, error, atau data.",
  },
  {
    name: "Hook React Query",
    path: "hooks/api/users",
    job: "Cache, status loading, toast, dan refresh data setelah mutation.",
  },
  {
    name: "Service",
    path: "services/user.service.ts",
    job: "Daftar endpoint beserta tipe payload dan response.",
  },
  {
    name: "Instance api",
    path: "services/api.ts",
    job: "baseURL, token, timeout, menyeragamkan error, logout saat 401.",
  },
  {
    name: "Server",
    path: IS_MOCK_API ? "src/mocks/handlers.ts" : "Backend Laravel",
    job: "Membalas dengan format ApiResponse<T>.",
  },
];

const ENV_ROWS: DocPropsRow[] = [
  {
    name: "VITE_API_URL",
    type: "string",
    note: "Base URL semua request. Path di service ditulis relatif, mis. /cms/users menjadi VITE_API_URL + /cms/users.",
  },
  {
    name: "VITE_API_MOCK",
    type: '"true" | "false"',
    defaultValue: "-",
    note: "true: request dijawab src/mocks tanpa backend (hanya saat npm run dev). Ubah ke false jika backend sudah jalan, lalu restart dev server.",
  },
];

const API_ROWS: DocPropsRow[] = [
  { name: "baseURL", type: "string", defaultValue: "VITE_API_URL", note: "Diambil dari .env." },
  { name: "timeout", type: "number", defaultValue: "10000", note: "Request yang lebih dari 10 detik dibatalkan dan dianggap error jaringan (status 0)." },
  { name: "Content-Type", type: "header", defaultValue: '"application/json"', note: "Body dikirim sebagai JSON. postFormData menggantinya menjadi multipart/form-data." },
  { name: "Authorization", type: "header", defaultValue: "Bearer <token>", note: "Ditambahkan otomatis dari useAuthStore jika user sudah login." },
  { name: "Error", type: "ApiError", note: "Semua error di-reject sebagai { message, status, errors }, bukan AxiosError." },
  { name: "401", type: "logout", note: "Sesi berakhir otomatis, kecuali 401 dari request milik sesi lama." },
];

const RESPONSE_ROWS: DocPropsRow[] = [
  { name: "data", type: "ApiResponse<PaginatedData<User>> | undefined", note: "Seluruh body response. Masih undefined saat pertama kali memuat." },
  { name: "data.data.data", type: "User[]", note: "Baris tabel." },
  { name: "data.data.meta.total", type: "number", note: "Jumlah semua data, untuk pagination (totalRows)." },
  { name: "data.data.meta.last_page", type: "number", note: "Nomor halaman terakhir." },
  { name: "data.message", type: "string", note: "Pesan dari server, mis. untuk toast." },
];

const CHOOSE_ROWS: DocPropsRow[] = [
  { name: "GET list / tabel", type: "useQuery", note: "useUsers(params). Data di-cache per kombinasi params." },
  { name: "GET detail", type: "useQuery", note: "useUserDetail(id). Tidak berjalan selama id kosong." },
  { name: "GET opsi dropdown", type: "useQuery", note: "useFormComplexOptions(). staleTime panjang karena jarang berubah." },
  { name: "POST create", type: "useMutation", note: "useCreateUser(). Dijalankan lewat mutate(payload)." },
  { name: "PUT / PATCH update", type: "useMutation", note: "useUpdateUser(). mutate({ id, payload })." },
  { name: "DELETE", type: "useMutation", note: "useDeleteUser(). mutate(id)." },
  { name: "Login, upload, aksi lain", type: "useMutation", note: "Semua yang mengubah data di server, walaupun bukan CRUD." },
];

const HOOK_ROWS: DocPropsRow[] = [
  { name: "useUsers(params)", type: "GET /cms/users", note: "List dengan pagination, search, sort, dan filter. Lihat halaman List." },
  { name: "useUserDetail(id)", type: "GET /cms/users/:id", note: "Satu user. Lihat halaman Detail." },
  { name: "useCreateUser({ asFormData })", type: "POST /cms/users", note: "JSON secara default, FormData jika asFormData: true." },
  { name: "useUpdateUser()", type: "PUT /cms/users/:id", note: "mutate({ id, payload }). Payload boleh sebagian." },
  { name: "useDeleteUser()", type: "DELETE /cms/users/:id", note: "mutate(id). Hanya daftar yang dimuat ulang." },
  { name: "useBulkUpdateUsers()", type: "PUT /cms/users/:id × n", note: "Satu request per user, 5 berjalan bersamaan." },
  { name: "useBulkDeleteUsers()", type: "DELETE /cms/users/:id × n", note: "Sama seperti di atas, untuk hapus massal." },
  { name: "useImportUsers()", type: "POST /cms/users × n", note: "Import Excel. Mengembalikan baris yang ditolak server." },
  { name: "useLogin(options)", type: "POST /cms/authentication/login", note: "Menerima opsi useMutation langsung (onSuccess, onError)." },
  { name: "useFormComplexOptions()", type: "GET /cms/form-complex/options", note: "Opsi dropdown untuk Form Complex." },
  { name: "useSubmitFormComplex()", type: "POST /cms/form-complex", note: "Kirim seluruh form multi-tab sebagai FormData." },
];

/* ================= CONTOH KECIL ================= */

/** Diagram lapisan: horizontal di layar sangat lebar, vertikal di layar lainnya. */
const LayerDiagram = () => (
  <div className="flex flex-col items-stretch gap-2 2xl:flex-row 2xl:items-center">
    {LAYERS.map((layer, index) => (
      <Fragment key={layer.name}>
        {index > 0 && (
          <div className="flex justify-center text-gray-400">
            <ArrowDown className="2xl:hidden" size={18} />
            <ArrowRight className="hidden 2xl:block" size={18} />
          </div>
        )}
        <div className="flex flex-1 flex-col gap-1 rounded-lg border bg-gray-50 p-3 dark:border-white/10 dark:bg-white/5">
          <span className="text-sm font-semibold">{layer.name}</span>
          <code className="text-xs text-primary-600 dark:text-primary-300">{layer.path}</code>
          <span className="text-xs text-gray-600 dark:text-gray-400">{layer.job}</span>
        </div>
      </Fragment>
    ))}
  </div>
);

/** Response asli dari server, supaya bentuknya tidak perlu ditebak. */
const RawResponse = () => {
  const { data, error, isLoading, refetch } = useUsers(firstPage(2));

  if (isLoading) return <BaseLoaderSpiner centered label="Memuat response..." />;
  if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  return <JsonPreview label="GET /cms/users?page=1&per_page=2" value={data} />;
};

/* ================= HALAMAN ================= */

const DocIntegrationApiOverview = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Alur request dari komponen sampai server"
      description={
        <>
          Setiap lapisan punya satu tugas. Halaman tidak pernah memanggil <code>axios</code> atau{" "}
          <code>fetch</code> sendiri, dan service tidak tahu apa-apa tentang React. Dengan begitu, mengganti
          endpoint cukup di service, dan mengubah perilaku cache cukup di hook.
        </>
      }
      code={`// 1. Halaman: cukup panggil hook
const { data, isLoading, error } = useUsers(params);

// 2. Hook (hooks/api/users/queries.ts): urus cache dan status
export function useUsers(params: ServerSideParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userService.list(toListParams(params)),
  });
}

// 3. Service (services/user.service.ts): urus endpoint dan tipe
export const userService = {
  ...createCrudService<User, CreateUserPayload, UpdateUserPayload>("/cms/users"),
};

// 4. api (services/api.ts): GET {VITE_API_URL}/cms/users?page=1&per_page=10
//    + header Authorization: Bearer <token>`}
    >
      <LayerDiagram />
    </DocExample>

    <DocExample
      title="2. Struktur folder"
      description="Satu resource (users, posts, roles, dst.) selalu punya file di tempat yang sama, jadi mudah dicari."
      language="bash"
      code={`src/
├── services/
│   ├── api.ts                  # instance axios + interceptor + postFormData
│   ├── crud.service.ts         # createCrudService: list, detail, create, update, remove
│   ├── user.service.ts         # userService = CRUD + endpoint tambahan
│   └── auth.service.ts
├── hooks/api/
│   └── users/
│       ├── keys.ts             # userKeys: kunci cache React Query
│       ├── queries.ts          # useUsers, useUserDetail (GET)
│       ├── mutations.ts        # useCreateUser, useUpdateUser, useDeleteUser, bulk, import
│       └── index.ts            # export * dari ketiganya
├── types/
│   ├── api.types.ts            # ApiResponse, PaginatedData, ApiError, ListParams, toListParams
│   └── user.types.ts           # User, CreateUserPayload, UpdateUserPayload
├── utils/
│   ├── error.utils.ts          # getErrorMessage
│   ├── form.utils.ts           # setServerErrors (error 422 ke field form)
│   └── global.utils.ts         # objectToFormData
├── lib/queryClient.ts          # aturan retry dan log error global
└── mocks/                      # API tiruan untuk development`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Import hook dari folder resource-nya: <code>{'import { useUsers } from "@/hooks/api/users";'}</code>
        </li>
        <li>
          Tipe entity dan payload ada di <code>src/types/&lt;resource&gt;.types.ts</code>.
        </li>
        <li>
          Langkah membuat resource baru dari nol ada di halaman <strong>Resource Baru</strong>.
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="3. Konfigurasi .env"
      description={
        <>
          Nilai <code>.env</code> dibaca saat dev server atau build dimulai. Setelah mengubahnya, jalankan ulang{" "}
          <code>npm run dev</code>.
        </>
      }
      language="bash"
      code={`# .env.development
VITE_API_URL=http://localhost:8000/api
# true = API tiruan di src/mocks. Ubah ke false jika backend sudah jalan.
VITE_API_MOCK=true

# .env.production
VITE_API_URL=https://api.domain-anda.com/api`}
    >
      <DocPropsTable caption="Variabel yang dipakai integrasi API" rows={ENV_ROWS} />
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Saat API tiruan aktif, login memakai akun <code>&lt;role&gt;@example.com</code> (mis.{" "}
        <code>admin@example.com</code>). Password-nya ada di <code>src/mocks/accounts.ts</code>.
      </p>
    </DocExample>

    <DocExample
      title="4. Instance api (axios)"
      description={
        <>
          Semua service memakai instance <code>api</code> yang sama, jadi token, timeout, dan penanganan error tidak
          perlu ditulis ulang. Jangan membuat instance axios baru di tempat lain.
        </>
      }
      code={`// services/api.ts (diringkas)
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Setiap request: tempelkan token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = \`Bearer \${token}\`;
  return config;
});

// Setiap error: seragamkan bentuknya menjadi ApiError
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) return Promise.reject({ message: "Network error...", status: 0 });
    if (error.response.status === 401 /* dan milik sesi sekarang */) logout();
    return Promise.reject({ message, status, errors });
  }
);`}
    >
      <DocPropsTable caption="Yang diatur otomatis oleh services/api.ts" rows={API_ROWS} />
    </DocExample>

    <DocExample
      title="5. Format response"
      description={
        <>
          Server membungkus semua data dengan <code>{"{ success, message, data }"}</code>. Untuk list, isi{" "}
          <code>data</code> mengikuti format paginator Laravel. Di bawah ini response asli dari server untuk dua user
          pertama.
        </>
      }
      code={`// types/api.types.ts
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface PaginatedData<T> {
  data: T[];
  meta: { current_page; from; last_page; per_page; to; total };
  links: { first; last; prev; next };
}

// Cara membaca di komponen
const { data } = useUsers(params);
const users = data?.data.data ?? [];       // baris
const total = data?.data.meta.total ?? 0;  // untuk pagination

const { data: detail } = useUserDetail(id);
const user = detail?.data;                 // satu User`}
    >
      <RawResponse />
      <DocPropsTable caption="Cara membaca hasil useUsers" rows={RESPONSE_ROWS} />
    </DocExample>

    <DocExample
      title="6. Format error"
      description={
        <>
          Error dari <code>api</code> selalu berbentuk <code>ApiError</code>, jadi komponen cukup membaca{" "}
          <code>status</code> dan <code>message</code>. Contoh menangani tiap status ada di halaman{" "}
          <strong>Error Handling</strong>.
        </>
      }
      code={`// types/api.types.ts
interface ApiError {
  message: string;                          // pesan untuk ditampilkan
  status: number;                           // 0 = jaringan/timeout, 401, 403, 404, 422, 500, ...
  errors?: Record<string, string[]> | null; // hanya untuk 422
}

// Contoh error 422 dari Laravel setelah melewati interceptor
{
  "message": "The email has already been taken.",
  "status": 422,
  "errors": { "email": ["The email has already been taken."] }
}

// Membaca error di komponen
const { error } = useUsers(params);
const { status } = (error ?? {}) as Partial<ApiError>;
getErrorMessage(error); // "The email has already been taken."`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          <code>getErrorMessage(error)</code> mengambil pesan dari error jenis apa pun, untuk toast atau teks.
        </li>
        <li>
          <code>setServerErrors(error, setError)</code> memasang pesan 422 ke field form masing-masing.
        </li>
        <li>
          <code>UIErrorState</code> menampilkan error query lengkap dengan tombol coba lagi.
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="7. useQuery atau useMutation?"
      description="Aturannya sederhana: membaca data memakai useQuery, mengubah data memakai useMutation."
      code={`// Membaca data → useQuery: berjalan otomatis saat komponen tampil
const { data, isLoading } = useUsers(params);

// Mengubah data → useMutation: berjalan saat mutate() dipanggil
const { mutate, isPending } = useCreateUser();
<Button onClick={() => mutate(payload)} loading={isPending}>Simpan</Button>`}
    >
      <DocPropsTable caption="Pilih jenis hook" rows={CHOOSE_ROWS} />
    </DocExample>

    <DocExample
      title="8. Daftar hook yang tersedia"
      description="Hook yang sudah ada di proyek ini. Pakai yang sudah ada sebelum membuat yang baru."
      code={`import {
  useUsers,
  useUserDetail,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  useBulkUpdateUsers,
  useBulkDeleteUsers,
  useImportUsers,
  userKeys,
} from "@/hooks/api/users";

import { useLogin } from "@/hooks/api/auth";
import { useFormComplexOptions, useSubmitFormComplex } from "@/hooks/api/form-complex";`}
    >
      <DocPropsTable caption="Hook dan endpoint-nya" rows={HOOK_ROWS} />
    </DocExample>

    <DocExample
      title="9. Aturan main"
      description="Kebiasaan yang membuat integrasi API tetap rapi seiring proyek membesar."
      code={`// ❌ Jangan: fetch manual + state sendiri
const [users, setUsers] = useState([]);
useEffect(() => {
  axios.get("http://localhost:8000/api/cms/users").then((res) => setUsers(res.data.data.data));
}, []);

// ❌ Jangan: salin data API ke Zustand / useState
const setUsers = useUserStore((s) => s.setUsers);
useEffect(() => { if (data) setUsers(data.data.data); }, [data]);

// ✅ Lakukan: pakai hook, baca langsung dari data
const { data, isLoading, error } = useUsers(params);
const users = data?.data.data ?? [];`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Data dari server hidup di cache React Query. Jangan disalin ke useState atau Zustand.</li>
        <li>
          Satu endpoint ditulis sekali di service. Komponen tidak menulis URL, kecuali untuk demo seperti di halaman
          ini.
        </li>
        <li>Toast sukses dan gagal sudah diurus hook mutation. Halaman cukup mengurus langkah berikutnya.</li>
        <li>
          Selalu tangani tiga keadaan: <code>isLoading</code>, <code>error</code>, dan data kosong.
        </li>
        <li>
          Gunakan <code>isPending</code> untuk menonaktifkan tombol submit agar data tidak terkirim dua kali.
        </li>
        <li>
          Setelah data berubah, refresh lewat <code>invalidateQueries</code>, bukan <code>window.location.reload()</code>.
        </li>
      </ul>
    </DocExample>
  </Stack>
);

export default DocIntegrationApiOverview;
