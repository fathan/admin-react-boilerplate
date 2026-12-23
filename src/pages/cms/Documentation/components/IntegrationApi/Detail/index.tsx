import { useRef, useState } from "react";
import { Input, NativeSelect, Stack } from "@chakra-ui/react";
import { UserX } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import { useUserDetail, useUsers } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { UserRoleBadge, UserStatusBadge } from "@/pages/cms/Users/components/UserBadges";
import type { ApiError } from "@/types/api.types";
import type { User } from "@/types/user.types";
import { firstPage } from "../Shared/demoData";
import { JsonPreview } from "../Shared/JsonPreview";
import { MockNotice } from "../Shared/MockNotice";
import { RequestLogPanel, useRequestLog } from "../Shared/RequestLog";
import { StateChips } from "../Shared/StateChips";

/* ================= DATA ================= */

const RESULT_ROWS: DocPropsRow[] = [
  { name: "data", type: "ApiResponse<User> | undefined", note: "Body response. User-nya ada di data.data." },
  { name: "isLoading", type: "boolean", note: "true saat request pertama untuk id ini berjalan dan belum ada data di cache." },
  { name: "status", type: '"pending" | "error" | "success"', note: "pending juga berlaku saat query belum berjalan karena id kosong." },
  { name: "fetchStatus", type: '"fetching" | "paused" | "idle"', note: "idle + status pending berarti query sedang menunggu (enabled: false)." },
  { name: "error", type: "ApiError | null", note: "Cek error.status === 404 untuk tampilan data tidak ditemukan." },
  { name: "refetch", type: "() => Promise", note: "Ambil ulang data id yang sama." },
];

/* ================= CONTOH KECIL ================= */

const isNotFound = (error: unknown) => (error as Partial<ApiError> | null)?.status === 404;

const UserCard = ({ user }: { user: User }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 rounded-lg border p-4 text-sm dark:border-white/10">
    <dt className="text-gray-500 dark:text-gray-400">ID</dt>
    <dd>{user.id}</dd>
    <dt className="text-gray-500 dark:text-gray-400">Nama</dt>
    <dd className="font-medium">{user.name}</dd>
    <dt className="text-gray-500 dark:text-gray-400">Email</dt>
    <dd>{user.email}</dd>
    <dt className="text-gray-500 dark:text-gray-400">Role</dt>
    <dd>
      <UserRoleBadge role={user.role} />
    </dd>
    <dt className="text-gray-500 dark:text-gray-400">Status</dt>
    <dd>
      <UserStatusBadge status={user.status} />
    </dd>
    <dt className="text-gray-500 dark:text-gray-400">Bergabung</dt>
    <dd>{user.join_date}</dd>
  </dl>
);

/** 1. Ketik ID, detail langsung dimuat. */
const DetailByIdExample = () => {
  const [id, setId] = useState("5");
  const { data, error, isLoading, isFetching, status, fetchStatus, refetch } = useUserDetail(id);

  const idRef = useRef(id);
  idRef.current = id;
  const { entries } = useRequestLog({
    limit: 3,
    match: (config) => config.method === "get" && config.url === `/cms/users/${idRef.current}`,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400">
          ID user
          <Input
            className="w-32"
            inputMode="numeric"
            placeholder="mis. 5"
            size="sm"
            value={id}
            onChange={(event) => setId(event.target.value.replace(/\D/g, ""))}
          />
        </label>
        {["1", "5", "99999", ""].map((value) => (
          <BaseButton key={value || "empty"} size="sm" variant="outline" onClick={() => setId(value)}>
            {value === "" ? "Kosongkan" : value === "99999" ? "99999 (tidak ada)" : `ID ${value}`}
          </BaseButton>
        ))}
      </div>

      <StateChips values={{ status, fetchStatus, isLoading, isFetching }} />

      {!id ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          ID kosong, jadi query tidak berjalan (<code>enabled: !!id</code>). Tidak ada request yang dikirim.
        </p>
      ) : isLoading ? (
        <BaseLoaderSpiner centered label="Memuat user..." />
      ) : isNotFound(error) ? (
        <BaseEmptyData
          description="User ini mungkin sudah dihapus, atau ID-nya salah."
          icon={UserX}
          title="User tidak ditemukan"
        />
      ) : error ? (
        <UIErrorState error={error} onRetry={() => void refetch()} />
      ) : data ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <UserCard user={data.data} />
          <JsonPreview label="Response" value={data} />
        </div>
      ) : null}

      <RequestLogPanel entries={entries} />
    </div>
  );
};

/** 2. Detail baru diambil setelah user dipilih dari daftar. */
const DependentQueryExample = () => {
  const [selectedId, setSelectedId] = useState("");
  const { data: list, isLoading: isListLoading } = useUsers(firstPage(5));
  const { data: detail, isLoading, status, fetchStatus } = useUserDetail(selectedId);

  return (
    <div className="flex flex-col gap-3">
      <NativeSelect.Root className="max-w-sm" disabled={isListLoading} size="sm">
        <NativeSelect.Field
          aria-label="Pilih user"
          value={selectedId}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          <option value="">{isListLoading ? "Memuat daftar..." : "Pilih user..."}</option>
          {list?.data.data.map((user) => (
            <option key={user.id} value={String(user.id)}>
              {user.name}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>

      <StateChips values={{ selectedId: selectedId || '""', status, fetchStatus }} />

      {!selectedId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Belum ada user dipilih, jadi detail belum diminta.</p>
      ) : isLoading ? (
        <BaseLoaderSpiner centered />
      ) : detail ? (
        <UserCard user={detail.data} />
      ) : null}
    </div>
  );
};

/** 3. 404 ditampilkan sebagai "tidak ditemukan", bukan error umum. */
const NotFoundExample = () => {
  const { error, isLoading, refetch } = useUserDetail("99999");

  if (isLoading) return <BaseLoaderSpiner centered />;

  if (isNotFound(error)) {
    return (
      <BaseEmptyData
        description="User ini mungkin sudah dihapus, atau link-nya tidak benar."
        icon={UserX}
        title="User tidak ditemukan"
      />
    );
  }

  return error ? <UIErrorState error={error} onRetry={() => void refetch()} /> : <p className="text-sm">Ditemukan.</p>;
};

/* ================= HALAMAN ================= */

const DocIntegrationApiDetail = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Ambil satu data dengan useUserDetail"
      description={
        <>
          <code>useUserDetail(id)</code> memanggil <code>GET /cms/users/:id</code>. Setiap id punya cache sendiri, jadi
          membuka ID yang pernah dibuka akan langsung tampil. Coba ganti ID, kosongkan, atau isi ID yang tidak ada.
        </>
      }
      code={`import { useUserDetail } from "@/hooks/api/users";

const UserDetail = ({ id }: { id: string }) => {
  const { data, isLoading, error, refetch } = useUserDetail(id);

  if (isLoading) return <BaseLoaderSpiner centered label="Memuat user..." />;

  if ((error as Partial<ApiError> | null)?.status === 404) {
    return <BaseEmptyData icon={UserX} title="User tidak ditemukan" />;
  }

  if (error || !data) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  const user = data.data; // ApiResponse<User> → User
  return <h2>{user.name}</h2>;
};`}
    >
      <DetailByIdExample />
    </DocExample>

    <DocExample
      title="2. Menunggu ID (dependent query)"
      description={
        <>
          Hook ini memakai <code>enabled: !!id</code>. Selama id masih kosong, query menunggu dan tidak mengirim
          request. Polanya cocok untuk detail yang bergantung pada pilihan user, atau pada hasil query lain.
        </>
      }
      code={`// hooks/api/users/queries.ts
export function useUserDetail(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userService.detail(id),
    enabled: !!id, // ← tidak berjalan selama id kosong
  });
}

// Komponen: detail baru diambil setelah user dipilih
const [selectedId, setSelectedId] = useState("");
const { data: list } = useUsers(params);
const { data: detail, status, fetchStatus } = useUserDetail(selectedId);
// selectedId kosong → status: "pending", fetchStatus: "idle" (menunggu, tanpa request)

<select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
  <option value="">Pilih user...</option>
  {list?.data.data.map((user) => (
    <option key={user.id} value={String(user.id)}>{user.name}</option>
  ))}
</select>`}
    >
      <DependentQueryExample />
    </DocExample>

    <DocExample
      title="3. Data tidak ditemukan (404)"
      description={
        <>
          Bedakan 404 dari error lain. 404 berarti datanya memang tidak ada, jadi tombol coba lagi tidak berguna.
          Error 4xx juga tidak dicoba ulang otomatis oleh <code>queryClient</code>, sehingga pesannya langsung tampil.
        </>
      }
      code={`const { error, isLoading, refetch } = useUserDetail("99999");

if (isLoading) return <BaseLoaderSpiner centered />;

if ((error as Partial<ApiError> | null)?.status === 404) {
  return (
    <BaseEmptyData
      icon={UserX}
      title="User tidak ditemukan"
      description="User ini mungkin sudah dihapus, atau link-nya tidak benar."
    />
  );
}

if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;`}
    >
      <NotFoundExample />
    </DocExample>

    <DocExample
      title="4. Halaman detail dan edit: ambil ID dari URL"
      description={
        <>
          Di halaman sungguhan, ID diambil dari route dengan <code>useParams</code>. Proyek ini membungkus pola
          tersebut di <code>UserLoader</code> supaya halaman detail dan edit tidak menulis ulang loading, 404, dan
          error.
        </>
      }
      code={`// routes: { path: "users/update/:id", element: <CmsUsersUpdate /> }

// pages/cms/Users/components/UserLoader/index.tsx
const UserLoader = ({ children }: { children: (user: User) => ReactNode }) => {
  const { id = "" } = useParams();
  const { data, error, isLoading, refetch } = useUserDetail(id);

  if (isLoading) return <BaseLoaderSpiner centered label="Loading user..." />;
  if ((error as Partial<ApiError> | null)?.status === 404) return <BaseEmptyData title="User not found" />;
  if (!data) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  return children(data.data);
};

// pages/cms/Users/Update/index.tsx
<UserLoader>
  {(user) => <UserForm user={user} onSubmit={...} />}
</UserLoader>`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          <code>useParams()</code> mengembalikan string. Beri nilai awal <code>{'""'}</code> supaya tipe-nya pasti
          string dan <code>enabled</code> bekerja.
        </li>
        <li>
          Pola <em>render prop</em> (<code>{"children(user)"}</code>) menjamin form hanya tampil setelah user tersedia,
          jadi form tidak perlu menangani <code>undefined</code>.
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="5. Nilai kembalian useUserDetail"
      description="Yang paling sering dipakai dari hasil useUserDetail."
      code={`const { data, isLoading, status, fetchStatus, error, refetch } = useUserDetail(id);

const user = data?.data;                       // User | undefined
const isWaiting = status === "pending" && fetchStatus === "idle"; // id kosong`}
    >
      <DocPropsTable caption="Nilai yang dikembalikan" rows={RESULT_ROWS} />
    </DocExample>
  </Stack>
);

export default DocIntegrationApiDetail;
