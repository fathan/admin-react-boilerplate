import { useEffect, useState } from "react";
import { Stack } from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import { toaster } from "@/components/ui/toaster";
import { useUserDetail, useUsers, userKeys } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { userService } from "@/services/user.service";
import type { ApiResponse, PaginatedData } from "@/types/api.types";
import type { User } from "@/types/user.types";
import { getErrorMessage } from "@/utils/error.utils";
import { sleep } from "@/utils/global.utils";
import { DemoUserTable } from "../Shared/DemoUserTable";
import { firstPage } from "../Shared/demoData";
import { MockNotice } from "../Shared/MockNotice";
import { StateChips } from "../Shared/StateChips";

/* ================= DATA ================= */

type UserList = ApiResponse<PaginatedData<User>>;
type UserDetail = ApiResponse<User>;

const KEY_ROWS: DocPropsRow[] = [
  { name: "userKeys.all", type: '["users"]', note: "Induk semua cache user. Invalidate ini = semua list dan detail." },
  { name: "userKeys.lists()", type: '["users", "list"]', note: "Semua list, apa pun params-nya." },
  { name: "userKeys.list(params)", type: '["users", "list", params]', note: "Satu list dengan params tertentu. Dipakai useUsers." },
  { name: "userKeys.details()", type: '["users", "detail"]', note: "Semua detail." },
  { name: "userKeys.detail(id)", type: '["users", "detail", id]', note: "Satu user. Dipakai useUserDetail." },
];

const TIMING_ROWS: DocPropsRow[] = [
  { name: "staleTime", type: "ms", defaultValue: "0 (useUsers: 30 detik)", note: "Selama masih fresh, data dari cache dipakai tanpa request. Setelah stale, request dikirim ulang saat ada pemicu." },
  { name: "gcTime", type: "ms", defaultValue: "5 menit", note: "Berapa lama cache yang tidak dipakai komponen mana pun disimpan sebelum dibuang." },
  { name: "refetchOnWindowFocus", type: "boolean", defaultValue: "true (useUsers: false)", note: "Muat ulang data stale saat tab browser kembali aktif." },
  { name: "refetchOnMount", type: "boolean", defaultValue: "true", note: "Muat ulang data stale saat komponen baru memakai query yang sama." },
  { name: "refetchInterval", type: "ms | false", defaultValue: "false", note: "Polling, mis. 10_000 untuk dashboard yang harus selalu baru." },
];

const METHOD_ROWS: DocPropsRow[] = [
  { name: "invalidateQueries({ queryKey })", type: "async", note: "Tandai stale. Query yang sedang dipakai langsung dimuat ulang. Cara standar setelah mutation." },
  { name: "refetchQueries({ queryKey })", type: "async", note: "Muat ulang sekarang juga, tanpa menandai stale lebih dulu." },
  { name: "setQueryData(key, updater)", type: "sync", note: "Ubah isi cache tanpa request, mis. dari response mutation atau optimistic update." },
  { name: "getQueryData(key)", type: "sync", note: "Baca isi cache saat ini (bisa undefined)." },
  { name: "prefetchQuery({ queryKey, queryFn })", type: "async", note: "Isi cache lebih dulu, mis. saat hover, supaya halaman berikutnya langsung tampil." },
  { name: "cancelQueries({ queryKey })", type: "async", note: "Batalkan request yang sedang berjalan, wajib sebelum optimistic update." },
  { name: "removeQueries({ queryKey })", type: "sync", note: "Buang cache, mis. detail data yang baru dihapus." },
  { name: "clear()", type: "sync", note: "Buang semua cache. Sudah dipanggil otomatis saat token berubah (logout/login)." },
];

/* ================= CONTOH KECIL ================= */

/** Tabel isi cache React Query untuk semua key yang diawali "users". */
const CacheInspector = () => {
  const queryClient = useQueryClient();
  const [, setVersion] = useState(0);

  useEffect(() => {
    const rerender = () => setVersion((version) => version + 1);
    const unsubscribe = queryClient.getQueryCache().subscribe(rerender);
    // Status stale berubah karena waktu, bukan karena event, jadi perbarui setiap detik.
    const timer = setInterval(rerender, 1000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, [queryClient]);

  const queries = queryClient
    .getQueryCache()
    .findAll({ queryKey: userKeys.all })
    .sort((a, b) => a.queryHash.localeCompare(b.queryHash));

  return (
    <div className="overflow-x-auto rounded-lg border dark:border-white/10">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b text-gray-500 dark:text-gray-400 dark:border-white/10">
            <th className="px-3 py-2 font-medium">queryKey</th>
            <th className="px-3 py-2 font-medium">status</th>
            <th className="px-3 py-2 font-medium">fetch</th>
            <th className="px-3 py-2 font-medium">stale</th>
            <th className="px-3 py-2 font-medium">dipakai</th>
            <th className="px-3 py-2 font-medium">diperbarui</th>
          </tr>
        </thead>
        <tbody>
          {queries.length === 0 ? (
            <tr>
              <td className="px-3 py-2 text-gray-500 dark:text-gray-400" colSpan={6}>
                Cache user masih kosong.
              </td>
            </tr>
          ) : (
            queries.map((query) => (
              <tr key={query.queryHash} className="border-b last:border-b-0 dark:border-white/10">
                <td className="max-w-md truncate px-3 py-1.5" title={query.queryHash}>
                  <code>{query.queryHash}</code>
                </td>
                <td className="px-3 py-1.5">{query.state.status}</td>
                <td className={`px-3 py-1.5 ${query.state.fetchStatus === "fetching" ? "font-semibold text-primary-600 dark:text-primary-400" : ""}`}>
                  {query.state.fetchStatus}
                </td>
                <td className="px-3 py-1.5">{query.isStale() ? "ya" : "tidak"}</td>
                <td className="px-3 py-1.5">{query.getObserversCount()} komponen</td>
                <td className="px-3 py-1.5 tabular-nums">
                  {query.state.dataUpdatedAt ? new Date(query.state.dataUpdatedAt).toLocaleTimeString("id-ID") : "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

/** Dua komponen yang sedang memakai data, supaya ada query aktif di cache. */
const ActiveQueries = () => {
  const list = useUsers(firstPage(3));
  const detail = useUserDetail("1");

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="rounded-lg border p-3 text-sm dark:border-white/10">
        <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">useUsers(page 1, 3 baris)</div>
        {list.data?.data.data.map((user) => <div key={user.id}>{user.name}</div>) ?? <BaseLoaderSpiner size="sm" />}
      </div>
      <div className="rounded-lg border p-3 text-sm dark:border-white/10">
        <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">useUserDetail("1")</div>
        {detail.data ? (
          <>
            <div className="font-medium">{detail.data.data.name}</div>
            <div className="text-gray-500 dark:text-gray-400">{detail.data.data.email}</div>
          </>
        ) : (
          <BaseLoaderSpiner size="sm" />
        )}
      </div>
    </div>
  );
};

/** 1 & 2. Lihat isi cache, lalu invalidate dengan cakupan berbeda. */
const InvalidateExample = () => {
  const queryClient = useQueryClient();

  return (
    <div className="flex flex-col gap-3">
      <ActiveQueries />
      <div className="flex flex-wrap gap-2">
        <BaseButton size="sm" variant="outline" onClick={() => void queryClient.invalidateQueries({ queryKey: userKeys.all })}>
          invalidate userKeys.all
        </BaseButton>
        <BaseButton size="sm" variant="outline" onClick={() => void queryClient.invalidateQueries({ queryKey: userKeys.lists() })}>
          invalidate userKeys.lists()
        </BaseButton>
        <BaseButton size="sm" variant="outline" onClick={() => void queryClient.invalidateQueries({ queryKey: userKeys.detail("1") })}>
          invalidate userKeys.detail("1")
        </BaseButton>
      </div>
      <CacheInspector />
    </div>
  );
};

/** 3. Ubah isi cache tanpa request. */
const SetQueryDataExample = () => {
  const queryClient = useQueryClient();
  const { data, isFetching } = useUserDetail("1");

  const renameInCache = () => {
    queryClient.setQueryData<UserDetail>(userKeys.detail("1"), (old) =>
      old ? { ...old, data: { ...old.data, name: `${old.data.name.replace(/ \(cache\)$/, "")} (cache)` } } : old
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="text-sm">
        Nama user #1: <strong>{data?.data.name ?? "..."}</strong>
      </div>
      <StateChips values={{ isFetching }} />
      <div className="flex flex-wrap gap-2">
        <BaseButton size="sm" onClick={renameInCache}>
          Ubah nama di cache saja
        </BaseButton>
        <BaseButton
          size="sm"
          variant="outline"
          onClick={() => void queryClient.invalidateQueries({ queryKey: userKeys.detail("1") })}
        >
          Ambil ulang dari server
        </BaseButton>
      </div>
    </div>
  );
};

/** 4. Prefetch detail saat kursor berada di atas nama. */
const PrefetchExample = () => {
  const queryClient = useQueryClient();
  const { data: list } = useUsers(firstPage(5));
  const [selectedId, setSelectedId] = useState("");
  const { data: detail, isLoading } = useUserDetail(selectedId);
  const [prefetched, setPrefetched] = useState<string[]>([]);

  const prefetch = (id: string) => {
    void queryClient.prefetchQuery({
      queryKey: userKeys.detail(id),
      queryFn: () => userService.detail(id),
      staleTime: 30_000,
    });
    setPrefetched((previous) => (previous.includes(id) ? previous : [...previous, id]));
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <ul className="flex flex-col gap-1">
        {list?.data.data.map((user) => {
          const id = String(user.id);
          return (
            <li key={user.id}>
              <button
                className={`w-full rounded-md px-3 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-white/10 ${
                  selectedId === id ? "bg-primary-50 font-medium dark:bg-primary-500/10" : ""
                }`}
                type="button"
                onClick={() => setSelectedId(id)}
                onFocus={() => prefetch(id)}
                onMouseEnter={() => prefetch(id)}
              >
                {user.name}
                {prefetched.includes(id) && <span className="ml-2 text-xs text-green-600 dark:text-green-400">prefetched</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="rounded-lg border p-3 text-sm dark:border-white/10">
        {!selectedId ? (
          <span className="text-gray-500 dark:text-gray-400">Arahkan kursor ke nama, lalu klik.</span>
        ) : isLoading ? (
          <BaseLoaderSpiner size="sm" label="Memuat (belum di-prefetch)..." />
        ) : detail ? (
          <>
            <div className="font-medium">{detail.data.name}</div>
            <div className="text-gray-500 dark:text-gray-400">{detail.data.email}</div>
            <div className="mt-2 text-xs text-green-600 dark:text-green-400">Langsung tampil dari cache.</div>
          </>
        ) : null}
      </div>
    </div>
  );
};

/** 5. Optimistic update: UI berubah dulu, dikembalikan jika server menolak. */
const useToggleStatusOptimistic = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, shouldFail }: { user: User; shouldFail: boolean }) => {
      if (shouldFail) {
        await sleep(800);
        throw new Error("Simulasi gagal: status dikembalikan seperti semula");
      }
      return userService.update(String(user.id), { status: user.status === "active" ? "inactive" : "active" });
    },

    onMutate: async ({ user }) => {
      // 1. Hentikan refetch yang sedang berjalan supaya tidak menimpa perubahan optimistis
      await queryClient.cancelQueries({ queryKey: userKeys.lists() });
      // 2. Simpan isi cache sekarang untuk rollback
      const snapshots = queryClient.getQueriesData<UserList>({ queryKey: userKeys.lists() });
      // 3. Ubah cache langsung
      const nextStatus: User["status"] = user.status === "active" ? "inactive" : "active";
      queryClient.setQueriesData<UserList>({ queryKey: userKeys.lists() }, (old) =>
        old && {
          ...old,
          data: { ...old.data, data: old.data.data.map((item) => (item.id === user.id ? { ...item, status: nextStatus } : item)) },
        }
      );
      return { snapshots };
    },

    onError: (error, _variables, context) => {
      // 4. Gagal: kembalikan isi cache
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },

    // 5. Selesai: sinkronkan lagi dengan server
    onSettled: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
};

const OptimisticExample = () => {
  const { data } = useUsers(firstPage(5));
  const { mutate } = useToggleStatusOptimistic();
  const [shouldFail, setShouldFail] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center gap-2 text-sm">
        <input checked={shouldFail} type="checkbox" onChange={(event) => setShouldFail(event.target.checked)} />
        Simulasikan server gagal
      </label>
      <DemoUserTable
        renderActions={(user) => (
          <BaseButton size="xs" variant="outline" onClick={() => mutate({ user, shouldFail })}>
            {user.status === "active" ? "Nonaktifkan" : "Aktifkan"}
          </BaseButton>
        )}
        users={data?.data.data ?? []}
      />
    </div>
  );
};

/* ================= HALAMAN ================= */

const DocIntegrationApiCache = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Query key: alamat setiap data di cache"
      description={
        <>
          React Query menyimpan setiap hasil query berdasarkan <code>queryKey</code>. Kunci user disusun bertingkat
          di <code>userKeys</code>, sehingga satu perintah bisa menyasar semua data user, semua list, atau satu detail
          saja. Tabel di bawah adalah isi cache sungguhan saat ini; buka halaman List atau Detail lalu kembali ke sini
          untuk melihat kuncinya bertambah.
        </>
      }
      code={`// hooks/api/users/keys.ts
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params: ServerSideParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

// Hasil:
userKeys.all                    // ["users"]
userKeys.list({ page: 1, ... }) // ["users", "list", { page: 1, ... }]
userKeys.detail("1")            // ["users", "detail", "1"]

// Pencocokan bersifat awalan (prefix):
invalidateQueries({ queryKey: ["users"] })          // semua list + semua detail
invalidateQueries({ queryKey: ["users", "list"] })  // semua list saja`}
    >
      <CacheInspector />
      <DocPropsTable caption="Kunci yang tersedia" rows={KEY_ROWS} />
    </DocExample>

    <DocExample
      title="2. invalidateQueries: refresh setelah data berubah"
      description={
        <>
          Setelah mutation, hook memanggil <code>invalidateQueries</code>. Query yang sedang dipakai komponen
          (kolom "dipakai" &gt; 0) langsung dimuat ulang; sisanya hanya ditandai stale dan dimuat ulang saat dipakai
          lagi. Tekan tombol dan perhatikan kolom fetch.
        </>
      }
      code={`const queryClient = useQueryClient();

// Setelah create/update: semua data user
queryClient.invalidateQueries({ queryKey: userKeys.all });

// Setelah delete: list saja
queryClient.invalidateQueries({ queryKey: userKeys.lists() });

// Satu user saja
queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });

// Data resource lain yang ikut berubah, mis. statistik dashboard
queryClient.invalidateQueries({ queryKey: ["dashboard", "stats"] });`}
    >
      <InvalidateExample />
    </DocExample>

    <DocExample
      title="3. setQueryData: ubah cache tanpa request"
      description={
        <>
          Jika response mutation sudah berisi data terbaru, simpan langsung ke cache dengan{" "}
          <code>setQueryData</code> sehingga tidak perlu request ulang. Tombol pertama mengubah nama hanya di cache;
          tombol kedua mengambil ulang dari server dan mengembalikannya.
        </>
      }
      code={`// Simpan response update langsung ke cache detail
const queryClient = useQueryClient();

mutate({ id, payload }, {
  onSuccess: (response) => {
    queryClient.setQueryData(userKeys.detail(id), response); // ApiResponse<User>
  },
});

// Updater function: hitung dari nilai lama (jangan diubah langsung, buat objek baru)
queryClient.setQueryData<ApiResponse<User>>(userKeys.detail("1"), (old) =>
  old ? { ...old, data: { ...old.data, name: "Nama baru" } } : old
);

// Baca cache tanpa hook
const cached = queryClient.getQueryData<ApiResponse<User>>(userKeys.detail("1"));`}
    >
      <SetQueryDataExample />
    </DocExample>

    <DocExample
      title="4. Prefetch: siapkan data sebelum dibutuhkan"
      description={
        <>
          Ambil detail saat kursor berada di atas nama, sebelum diklik. Saat diklik, <code>useUserDetail</code>{" "}
          menemukan datanya di cache dan langsung tampil tanpa loading.
        </>
      }
      code={`const queryClient = useQueryClient();

const prefetchUser = (id: string) =>
  queryClient.prefetchQuery({
    queryKey: userKeys.detail(id),       // harus sama persis dengan useUserDetail
    queryFn: () => userService.detail(id),
    staleTime: 30_000,                   // jangan prefetch ulang jika masih baru
  });

<Link
  to={\`/users/detail/\${user.id}\`}
  onMouseEnter={() => void prefetchUser(String(user.id))}
  onFocus={() => void prefetchUser(String(user.id))}
>
  {user.name}
</Link>`}
    >
      <PrefetchExample />
    </DocExample>

    <DocExample
      title="5. Optimistic update"
      description={
        <>
          UI berubah seketika sebelum server menjawab, lalu dikembalikan jika gagal. Cocok untuk aksi kecil yang
          hampir selalu berhasil (toggle, like, urutan). Centang "Simulasikan server gagal" untuk melihat rollback.
        </>
      }
      code={`export function useToggleUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (user: User) =>
      userService.update(String(user.id), { status: user.status === "active" ? "inactive" : "active" }),

    onMutate: async (user) => {
      await queryClient.cancelQueries({ queryKey: userKeys.lists() });          // 1. hentikan refetch
      const snapshots = queryClient.getQueriesData<UserList>({ queryKey: userKeys.lists() }); // 2. simpan

      queryClient.setQueriesData<UserList>({ queryKey: userKeys.lists() }, (old) =>  // 3. ubah cache
        old && {
          ...old,
          data: {
            ...old.data,
            data: old.data.data.map((item) =>
              item.id === user.id ? { ...item, status: user.status === "active" ? "inactive" : "active" } : item
            ),
          },
        }
      );
      return { snapshots };
    },

    onError: (error, _user, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data)); // 4. rollback
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),      // 5. sinkronkan
  });
}`}
    >
      <OptimisticExample />
    </DocExample>

    <DocExample
      title="6. Pengaturan waktu dan method queryClient"
      description="Opsi yang menentukan kapan data dianggap lama dan kapan dimuat ulang, serta method queryClient yang paling sering dipakai."
      code={`// Per query
useQuery({
  queryKey: dashboardKeys.stats(),
  queryFn: dashboardService.stats,
  staleTime: 60_000,          // fresh selama 1 menit
  refetchInterval: 30_000,    // polling tiap 30 detik
  refetchOnWindowFocus: true,
});

// Opsi data master yang jarang berubah
useQuery({ queryKey, queryFn, staleTime: 5 * 60_000 });

// Komponen di luar hook: ambil queryClient
const queryClient = useQueryClient();`}
    >
      <DocPropsTable caption="Opsi waktu" rows={TIMING_ROWS} />
      <DocPropsTable caption="Method queryClient" rows={METHOD_ROWS} />
    </DocExample>
  </Stack>
);

export default DocIntegrationApiCache;
