import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import AppIdleTimeout from "@/components/shared/organisms/AppIdleTimeout";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS_ROWS: DocPropsRow[] = [
  { name: "timeout", type: "number", defaultValue: "900 (15 menit)", note: "Lama tidak aktif sampai logout, dalam detik." },
  { name: "promptBefore", type: "number", defaultValue: "60", note: "Dialog peringatan muncul sekian detik sebelum logout." },
  { name: "onIdle", type: "() => void", defaultValue: "akhiri sesi + toast", note: "Dipanggil saat waktu habis atau Keluar sekarang diklik. Default memanggil endSession dari useConfirmLogout." },
  { name: "onPrompt / onActive", type: "() => void", note: "Dipanggil saat peringatan muncul, dan saat kembali aktif." },
  { name: "title / description", type: "ReactNode", note: "Isi dialog. Default: Sesi akan berakhir, dan penjelasan tidak aktif." },
  { name: "stayText / logoutText", type: "string", defaultValue: '"Tetap masuk" / "Keluar sekarang"', note: "Teks tombol." },
  { name: "urgentThreshold", type: "number", defaultValue: "10", note: "Hitung mundur merah pada sekian detik terakhir." },
  { name: "children", type: "(timer) => ReactNode", note: "Isi tambahan di dialog, mis. info draf tersimpan." },
  { name: "events", type: "string[]", defaultValue: "mouse, keyboard, scroll, sentuh", note: "Event yang dihitung sebagai aktivitas." },
  { name: "throttle", type: "number", defaultValue: "1000", note: "Jeda minimal antar pencatatan aktivitas, milidetik." },
  { name: "crossTab", type: "boolean", defaultValue: "true", note: "Aktif di satu tab menjaga semua tab tetap masuk." },
  { name: "storageKey", type: "string", defaultValue: '"idle-timer:last-activity"', note: "Kunci localStorage untuk crossTab." },
  { name: "dismissPromptOnActivity", type: "boolean", defaultValue: "false", note: "Gerak mouse menutup peringatan. Default: pengguna harus memilih." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Matikan pemantauan, mis. di halaman yang sedang memutar video." },
];

const HOOK_ROWS: DocPropsRow[] = [
  { name: "state", type: '"active" | "prompted" | "idle"', note: "Keadaan sekarang." },
  { name: "isPrompted / isIdle", type: "boolean", note: "Singkatan dari state." },
  { name: "idleAt", type: "number | null", note: "Waktu idle (epoch ms) saat peringatan tampil, untuk BaseCountdown." },
  { name: "reset()", type: "() => void", note: "Catat aktivitas sekarang dan kembali aktif." },
  { name: "idleNow()", type: "() => void", note: "Anggap idle sekarang juga." },
  { name: "getLastActiveAt()", type: "() => number", note: "Waktu aktivitas terakhir di tab mana pun." },
];

const DEMO_TIMEOUT = 20;
const DEMO_PROMPT = 10;

const timeNow = () => new Date().toLocaleTimeString("id-ID");

const DocOtherIdleTimeout = () => {
  const [running, setRunning] = useState(false);
  const [demoKey, setDemoKey] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [loggedOut, setLoggedOut] = useState(false);

  const addLog = (entry: string) => setLog((items) => [`${timeNow()} · ${entry}`, ...items].slice(0, 6));

  const start = () => {
    setLoggedOut(false);
    setRunning(true);
    setDemoKey((key) => key + 1);
    addLog(`Demo dimulai. Diamkan mouse dan keyboard selama ${DEMO_TIMEOUT - DEMO_PROMPT} detik.`);
  };

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Coba langsung"
        description={
          <>
            <code>AppIdleTimeout</code> memantau aktivitas pengguna. Setelah tidak aktif, dialog peringatan muncul dengan
            hitung mundur; jika tidak dijawab, sesi diakhiri. Demo ini memakai {DEMO_TIMEOUT} detik dengan peringatan{" "}
            {DEMO_PROMPT} detik sebelumnya, dan <code>onIdle</code> khusus sehingga akunmu tidak benar-benar keluar.
          </>
        }
        code={`<AppIdleTimeout
  timeout={20}
  promptBefore={10}
  storageKey="idle-timer:docs-demo"
  onPrompt={() => addLog("Peringatan muncul")}
  onActive={() => addLog("Tetap masuk")}
  onIdle={() => addLog("Logout (demo)")}
/>`}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <BaseButton size="sm" onClick={start}>
              {running ? "Mulai ulang demo" : "Mulai demo"}
            </BaseButton>
            {running && (
              <BaseButton
                size="sm"
                variant="outline"
                onClick={() => {
                  setRunning(false);
                  addLog("Demo dihentikan.");
                }}
              >
                Hentikan
              </BaseButton>
            )}
            <BaseBadge colorPalette={loggedOut ? "red" : running ? "green" : "gray"}>
              {loggedOut ? "keluar (demo)" : running ? "memantau" : "mati"}
            </BaseBadge>
          </div>
          <ul className="min-h-24 space-y-1 rounded-lg border p-3 font-mono text-xs">
            {log.length === 0 ? (
              <li className="text-gray-500 dark:text-gray-400">Klik Mulai demo, lalu jangan sentuh mouse dan keyboard.</li>
            ) : (
              log.map((entry, index) => <li key={`${log.length - index}-${entry}`}>{entry}</li>)
            )}
          </ul>
        </div>
        {running && (
          <AppIdleTimeout
            key={demoKey}
            timeout={DEMO_TIMEOUT}
            promptBefore={DEMO_PROMPT}
            storageKey="idle-timer:docs-demo"
            onPrompt={() => addLog("Peringatan muncul.")}
            onActive={() => addLog("Tetap masuk; hitungan dimulai lagi.")}
            onIdle={() => {
              addLog("Waktu habis: di aplikasi asli, sesi diakhiri di sini.");
              setLoggedOut(true);
              setRunning(false);
            }}
          >
            {() => <p className="text-xs text-gray-500 dark:text-gray-400">Ini demo; akunmu tidak akan keluar.</p>}
          </AppIdleTimeout>
        )}
      </DocExample>

      <DocExample
        title="2. Pasang di layout"
        description={
          <>
            Pasang sekali di layout halaman yang butuh login, mis. <code>CmsLayout</code>. Tanpa <code>onIdle</code>,
            sesi diakhiri di server dan browser lewat <code>endSession</code>, toast tampil, dan{" "}
            <code>ProtectedRoute</code> mengarahkan ke halaman login.
          </>
        }
        code={`// src/components/layouts/CmsLayout.tsx
import AppIdleTimeout from "@/components/shared/organisms/AppIdleTimeout";

export default function CmsLayout() {
  return (
    <div>
      ...
      <AppIdleTimeout timeout={15 * 60} promptBefore={60} />
    </div>
  );
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            Sudah terpasang di <code>CmsLayout</code>: logout setelah 15 menit tidak aktif, dengan peringatan 1 menit
            sebelumnya. Ubah lewat konstanta <code>IDLE_TIMEOUT_SECONDS</code> dan <code>IDLE_PROMPT_SECONDS</code>.
          </li>
          <li>
            Matikan sementara dengan <code>disabled</code>, mis. saat pengguna menonton video atau presentasi.
          </li>
        </ul>
      </DocExample>

      <DocExample
        title="3. Hook useIdleTimer"
        description={
          <>
            Logika yang sama tersedia sebagai hook untuk tampilan sendiri, mis. menyimpan draf otomatis, menjeda polling
            data, atau status "Away" di chat.
          </>
        }
        code={`import { useIdleTimer } from "@/components/shared/organisms/AppIdleTimeout/useIdleTimer";

const { isIdle, reset } = useIdleTimer({
  timeout: 5 * 60,
  crossTab: false,
  onIdle: () => saveDraft(),
});

// Jeda polling saat pengguna tidak aktif
useQuery({ queryKey: ["stats"], queryFn: fetchStats, refetchInterval: isIdle ? false : 30_000 });`}
      >
        <DocPropsTable caption="Hasil useIdleTimer" rows={HOOK_ROWS} />
      </DocExample>

      <DocExample
        title="4. Parameter"
        description="Semua props AppIdleTimeout. Selain teks dan tampilan, opsi yang sama berlaku untuk useIdleTimer."
        code={`<AppIdleTimeout
  timeout={30 * 60}
  promptBefore={2 * 60}
  title="Masih di sana?"
  onIdle={() => {
    saveDraft();
    endSession();
  }}
/>`}
      >
        <DocPropsTable caption="Props AppIdleTimeout" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            Aktivitas dibagikan antar tab lewat localStorage: aktif di satu tab menjaga semua tab, dan semua tab keluar
            bersamaan.
          </li>
          <li>Waktu dihitung dari jam sebenarnya, jadi tetap tepat setelah laptop tidur atau tab lama di latar belakang.</li>
          <li>Selama dialog tampil, gerak mouse tidak menutupnya; pengguna harus memilih. Tombol Esc sama dengan Tetap masuk.</li>
          <li>
            <b>Hanya di browser.</b> Batas waktu sesi tetap wajib diterapkan di backend, karena token bisa dipakai di luar
            aplikasi.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherIdleTimeout;
