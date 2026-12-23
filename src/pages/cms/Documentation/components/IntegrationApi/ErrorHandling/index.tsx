import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { AxiosError, AxiosHeaders } from "axios";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { api } from "@/services/api";
import { getErrorMessage } from "@/utils/error.utils";
import { TAKEN_EMAIL, makeSampleUser } from "../Shared/demoData";
import { JsonPreview } from "../Shared/JsonPreview";
import { IS_MOCK_API, MockNotice } from "../Shared/MockNotice";
import { StateChips } from "../Shared/StateChips";

/* ================= DATA ================= */

const MISSING_ENDPOINT = "/cms/endpoint-yang-belum-ada";

const STATUS_ROWS: DocPropsRow[] = [
  { name: "0", type: "jaringan / timeout", note: "Server tidak terjangkau, internet putus, CORS, atau lebih dari 10 detik. Dicoba ulang otomatis (query). Tampilkan tombol coba lagi." },
  { name: "401", type: "Unauthenticated", note: "Token tidak berlaku. Interceptor langsung logout dan cache dibersihkan. Halaman tidak perlu menangani." },
  { name: "403", type: "Forbidden", note: "Login, tetapi tidak berhak. Tampilkan AccessDenied atau sembunyikan aksinya." },
  { name: "404", type: "Not Found", note: "Data tidak ada / sudah dihapus. Tampilkan BaseEmptyData, bukan tombol coba lagi." },
  { name: "422", type: "Validation", note: "Input ditolak. error.errors berisi pesan per field → setServerErrors." },
  { name: "429", type: "Too Many Requests", note: "Terlalu sering. Tampilkan pesan, minta tunggu sebentar." },
  { name: "5xx", type: "Server error", note: "Kesalahan di server. Dicoba ulang 2 kali (query), lalu UIErrorState." },
];

type Scenario = {
  label: string;
  run: () => Promise<unknown>;
  advice: string;
};

const SCENARIOS: Scenario[] = [
  {
    label: "404 tidak ditemukan",
    run: () => api.get("/cms/users/99999"),
    advice: "Tampilkan BaseEmptyData \"tidak ditemukan\". Jangan tawarkan coba lagi.",
  },
  {
    label: "422 validasi",
    run: () => api.post("/cms/users", { ...makeSampleUser(), email: TAKEN_EMAIL }),
    advice: "Pasang error.errors ke field dengan setServerErrors(error, setError).",
  },
  {
    label: IS_MOCK_API ? "501 endpoint belum ada" : "404 endpoint belum ada",
    run: () => api.get(MISSING_ENDPOINT),
    advice: IS_MOCK_API
      ? "API tiruan membalas 501 untuk endpoint yang belum ditulis di src/mocks/handlers.ts."
      : "Periksa path di service dan route di backend.",
  },
  {
    label: "0 tanpa response",
    // Dibatalkan sebelum terkirim. Hasilnya sama dengan jaringan putus atau timeout: tidak ada response.
    run: () => api.get("/cms/users", { signal: AbortSignal.abort() }),
    advice:
      "Jaringan putus, timeout, CORS, dan request yang dibatalkan sama-sama tidak punya response, jadi menjadi status 0. Tampilkan pesan dan tombol coba lagi.",
  },
];

/** Contoh input untuk getErrorMessage. */
const MESSAGE_SAMPLES: Array<{ label: string; value: unknown }> = [
  {
    label: "ApiError (dari api)",
    value: { message: "The email has already been taken.", status: 422, errors: { email: ["The email has already been taken."] } },
  },
  {
    label: "AxiosError (axios tanpa interceptor)",
    value: new AxiosError("Request failed with status code 503", "ERR_BAD_RESPONSE", undefined, undefined, {
      data: { message: "Server sedang sibuk" },
      status: 503,
      statusText: "Service Unavailable",
      headers: {},
      config: { headers: new AxiosHeaders() },
    }),
  },
  { label: "Error biasa", value: new Error("Gagal membaca file") },
  { label: "Teks", value: "sesuatu yang aneh" },
  { label: "null", value: null },
];

/* ================= CONTOH KECIL ================= */

/** 2. Picu error sungguhan dan lihat bentuk yang di-reject oleh api. */
const ScenarioExample = () => {
  const [result, setResult] = useState<{ label: string; error?: unknown; advice: string }>();
  const [runningLabel, setRunningLabel] = useState<string>();

  const trigger = async ({ label, run, advice }: Scenario) => {
    setRunningLabel(label);
    try {
      await run();
      setResult({ label, advice: "Request berhasil, tidak ada error." });
    } catch (error) {
      setResult({ label, error, advice });
    } finally {
      setRunningLabel(undefined);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((scenario) => (
          <BaseButton
            key={scenario.label}
            disabled={!!runningLabel}
            isLoading={runningLabel === scenario.label}
            size="sm"
            variant="outline"
            onClick={() => void trigger(scenario)}
          >
            {scenario.label}
          </BaseButton>
        ))}
      </div>

      {result && result.error === undefined && <p className="text-sm">{result.advice}</p>}

      {result && result.error !== undefined && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <JsonPreview label={`catch (error) — ${result.label}`} value={result.error} />
          <div className="flex flex-col gap-2 text-sm">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">getErrorMessage(error)</span>
            <code className="rounded-md bg-gray-50 p-2 dark:bg-white/5">{getErrorMessage(result.error)}</code>
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Penanganan</span>
            <p>{result.advice}</p>
          </div>
        </div>
      )}
    </div>
  );
};

/** 3. Query yang gagal: dicoba ulang otomatis, lalu UIErrorState. */
const QueryRetryExample = () => {
  const [isStarted, setIsStarted] = useState(false);
  const { error, isLoading, isFetching, failureCount, status, refetch } = useQuery({
    queryKey: ["doc-integration-api", "error-demo"],
    queryFn: async () => (await api.get(MISSING_ENDPOINT)).data as unknown,
    enabled: isStarted,
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <BaseButton disabled={isStarted} size="sm" onClick={() => setIsStarted(true)}>
          Mulai query
        </BaseButton>
        <StateChips values={{ status, isFetching, failureCount }} />
      </div>

      {!isStarted ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Query memanggil <code>{MISSING_ENDPOINT}</code>. Error 5xx dicoba ulang 2 kali (perhatikan failureCount)
          sebelum pesan gagal tampil; error 4xx langsung tampil.
        </p>
      ) : isLoading ? (
        <BaseLoaderSpiner centered label={failureCount ? `Gagal ${failureCount}×, mencoba ulang...` : "Memuat..."} />
      ) : error ? (
        <UIErrorState error={error} title="Gagal memuat data" onRetry={() => void refetch()} />
      ) : (
        <p className="text-sm">Berhasil.</p>
      )}
    </div>
  );
};

/** 5. getErrorMessage untuk berbagai jenis error. */
const ErrorMessageExample = () => (
  <div className="overflow-x-auto rounded-lg border dark:border-white/10">
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b text-gray-500 dark:text-gray-400 dark:border-white/10">
          <th className="px-3 py-2 font-medium">Error</th>
          <th className="px-3 py-2 font-medium">getErrorMessage(error)</th>
        </tr>
      </thead>
      <tbody>
        {MESSAGE_SAMPLES.map(({ label, value }) => (
          <tr key={label} className="border-b last:border-b-0 dark:border-white/10">
            <td className="px-3 py-2">{label}</td>
            <td className="px-3 py-2">
              <code>{getErrorMessage(value)}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ================= HALAMAN ================= */

const DocIntegrationApiErrorHandling = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Bentuk error dan arti setiap status"
      description={
        <>
          Interceptor di <code>services/api.ts</code> mengubah semua error menjadi <code>ApiError</code>:{" "}
          <code>{"{ message, status, errors }"}</code>. Jadi di mana pun error ditangkap, cara membacanya sama.
        </>
      }
      code={`// types/api.types.ts
export interface ApiError {
  message: string;
  status: number;                           // 0 = jaringan/timeout
  errors?: Record<string, string[]> | null; // hanya untuk 422
}

// Membaca status dari error query/mutation
const { status } = (error ?? {}) as Partial<ApiError>;

if (status === 404) { /* tidak ditemukan */ }
if (status === 403) { /* tidak berhak */ }`}
    >
      <DocPropsTable caption="Status dan penanganannya" rows={STATUS_ROWS} />
    </DocExample>

    <DocExample
      title="2. Coba error sungguhan"
      description={
        <>
          Setiap tombol mengirim request yang pasti gagal, lalu menampilkan nilai yang ditangkap{" "}
          <code>catch</code>. Contoh ini memanggil <code>api</code> langsung supaya error terlihat apa adanya; di
          halaman sungguhan, request selalu lewat hook.
        </>
      }
      code={`try {
  await api.get("/cms/users/99999");
} catch (error) {
  // error sudah berbentuk ApiError
  console.log(error);                  // { message: "User not found.", status: 404, errors: null }
  console.log(getErrorMessage(error)); // "User not found."
}

// Tanpa response (jaringan putus, timeout, CORS, dibatalkan) → status 0
await api.get("/cms/users", { timeout: 1 });                     // timeout
await api.get("/cms/users", { signal: AbortSignal.abort() });   // dibatalkan
// → { message: "Network error. Please check your connection.", status: 0 }`}
    >
      <ScenarioExample />
    </DocExample>

    <DocExample
      title="3. Error di useQuery: retry otomatis dan UIErrorState"
      description={
        <>
          <code>queryClient</code> mencoba ulang query yang gagal karena jaringan atau 5xx sebanyak 2 kali. Error 4xx
          tidak dicoba ulang karena hasilnya tidak akan berubah. Setelah menyerah, tampilkan{" "}
          <code>UIErrorState</code> dengan tombol coba lagi.
        </>
      }
      code={`// lib/queryClient.ts
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const { status = 0 } = error as Partial<ApiError>;
        return (status < 400 || status >= 500) && failureCount < 2;
      },
    },
  },
});

// Komponen
const { data, error, isLoading, failureCount, refetch } = useUsers(params);

if (isLoading) return <BaseLoaderSpiner label={failureCount ? "Mencoba ulang..." : "Memuat..."} />;
if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;

// Matikan retry untuk satu query tertentu
useQuery({ queryKey, queryFn, retry: false });`}
    >
      <QueryRetryExample />
    </DocExample>

    <DocExample
      title="4. Error di mutation: global di hook, khusus di halaman"
      description={
        <>
          Hook mutation sudah menampilkan toast berisi <code>getErrorMessage(error)</code>. Halaman hanya menambahkan
          penanganan khusus lewat <code>onError</code> di <code>mutate</code>, paling sering{" "}
          <code>setServerErrors</code> untuk 422. Demo lengkapnya ada di halaman Create.
        </>
      }
      code={`// hooks/api/users/mutations.ts — berlaku di semua halaman
onError: (error: unknown) => {
  toaster.create({ title: getErrorMessage(error), type: "error" });
},

// Halaman — penanganan tambahan
mutate(values, {
  onError: (error) => {
    setServerErrors(error, setError); // 422 → pesan di bawah field

    const { status } = error as Partial<ApiError>;
    if (status === 403) navigate("/forbidden");
  },
});

// utils/form.utils.ts
export const setServerErrors = (error, setError) => {
  const { errors } = (error ?? {}) as Partial<ApiError>;
  Object.entries(errors ?? {}).forEach(([field, messages], index) => {
    setError(field, { type: "server", message: messages[0] }, { shouldFocus: index === 0 });
  });
};`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Jangan menampilkan toast kedua di halaman; toast dari hook sudah cukup.</li>
        <li>
          <code>mutateAsync</code> melempar error. Selalu bungkus dengan <code>try/catch</code>, atau error akan
          muncul sebagai unhandled rejection.
        </li>
        <li>
          Pesan 422 per field hanya tampil jika nama field form sama dengan key dari server (mis.{" "}
          <code>email</code>, <code>address.city</code>).
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="5. getErrorMessage untuk semua jenis error"
      description={
        <>
          Selalu pakai <code>getErrorMessage</code> untuk mengubah error menjadi teks. Fungsi ini aman untuk error
          dari <code>api</code>, axios mentah, <code>Error</code> biasa, maupun nilai tak terduga.
        </>
      }
      code={`import { getErrorMessage } from "@/utils/error.utils";

toaster.create({ title: getErrorMessage(error), type: "error" });
<Text color="fg.error">{getErrorMessage(error)}</Text>

// ❌ Hindari: bisa undefined, atau crash jika error bukan objek
(error as any).message`}
    >
      <ErrorMessageExample />
    </DocExample>

    <DocExample
      title="6. 401: sesi berakhir"
      description={
        <>
          Saat server membalas 401 untuk token yang sedang dipakai, interceptor memanggil <code>logout()</code>.
          Perubahan token membuat <code>queryClient.clear()</code> berjalan, sehingga data user sebelumnya tidak
          tersisa. Halaman tidak perlu menangani 401 sendiri.
        </>
      }
      code={`// services/api.ts
const { token, logout } = useAuthStore.getState();
const isCurrentSession = error.config?.headers?.Authorization === \`Bearer \${token}\`;

// Abaikan 401 dari request sesi lama (mis. request lambat setelah user login ulang)
if (status === 401 && isCurrentSession) logout();

// lib/queryClient.ts
useAuthStore.subscribe((state, previous) => {
  if (previous.token && state.token !== previous.token) queryClient.clear();
});`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Setelah logout, route guard mengarahkan user ke halaman login.</li>
        <li>
          Semua error query dan mutation juga dicatat ke console oleh <code>lib/queryClient.ts</code> untuk
          debugging.
        </li>
      </ul>
    </DocExample>
  </Stack>
);

export default DocIntegrationApiErrorHandling;
