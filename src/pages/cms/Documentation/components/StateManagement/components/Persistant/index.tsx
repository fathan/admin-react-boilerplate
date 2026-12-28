import { useState } from "react";
import { Badge, Button, Input, Stack, Text, Textarea } from "@chakra-ui/react";

import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import {
  PERSIST_DEMO_KEY,
  PERSIST_DEMO_VERSION,
  usePersistDemoStore,
  type DemoTheme,
} from "@/stores/persistDemoStore";

/* ================= BAGIAN DEMO ================= */

const CAR_PRESETS = [
  { name: "Ferrari", color: "Merah" },
  { name: "Jazz", color: "Biru" },
  { name: "Civic", color: "Hitam" },
  { name: "Xpander", color: "Putih" },
];

/** Daftar mobil yang tersimpan di localStorage */
const CarList = () => {
  const cars = usePersistDemoStore((state) => state.cars);
  const addCar = usePersistDemoStore((state) => state.addCar);
  const removeCar = usePersistDemoStore((state) => state.removeCar);

  const [name, setName] = useState("");
  const [color, setColor] = useState("");

  const submit = () => {
    const trimmedName = name.trim();
    const trimmedColor = color.trim();
    if (!trimmedName || !trimmedColor) return;
    addCar(trimmedName, trimmedColor);
    setName("");
    setColor("");
  };

  return (
    <Stack gap={4}>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Input
          size="sm"
          maxW="200px"
          placeholder="Nama mobil"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-label="Nama mobil"
        />
        <Input
          size="sm"
          maxW="160px"
          placeholder="Warna"
          value={color}
          onChange={(event) => setColor(event.target.value)}
          aria-label="Warna mobil"
        />
        <Button type="submit" size="sm" colorPalette="primary">
          Tambah
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {CAR_PRESETS.map((preset) => (
          <Button
            key={preset.name}
            size="2xs"
            variant="outline"
            onClick={() => addCar(preset.name, preset.color)}
          >
            + {preset.name}
          </Button>
        ))}
      </div>

      {cars.length === 0 ? (
        <Text fontSize="sm" color="fg.muted">
          Belum ada mobil. Tambahkan lalu muat ulang halaman, datanya tetap ada.
        </Text>
      ) : (
        <ul className="space-y-2">
          {cars.map((car) => (
            <li
              key={car.id}
              className="flex items-center justify-between rounded-md border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5 px-3 py-2 text-sm"
            >
              <span>
                <strong>{car.name}</strong> <span className="text-gray-500 dark:text-gray-400">· {car.color}</span>
              </span>
              <Button size="2xs" variant="ghost" colorPalette="red" onClick={() => removeCar(car.id)}>
                Hapus
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Stack>
  );
};

/** Pengaturan tampilan dan catatan. Tema dan catatan disimpan, judul draf tidak. */
const Settings = () => {
  const theme = usePersistDemoStore((state) => state.theme);
  const setTheme = usePersistDemoStore((state) => state.setTheme);
  const notes = usePersistDemoStore((state) => state.notes);
  const setNotes = usePersistDemoStore((state) => state.setNotes);
  const draftTitle = usePersistDemoStore((state) => state.draftTitle);
  const setDraftTitle = usePersistDemoStore((state) => state.setDraftTitle);

  const themes: DemoTheme[] = ["light", "dark"];
  const isDark = theme === "dark";

  return (
    <Stack gap={4}>
      <div>
        <Text fontSize="sm" fontWeight="medium" mb={2}>
          Tema <Badge colorPalette="green" variant="subtle">tersimpan</Badge>
        </Text>
        <div className="flex gap-2">
          {themes.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={theme === value ? "solid" : "outline"}
              colorPalette="primary"
              onClick={() => setTheme(value)}
            >
              {value === "light" ? "Terang" : "Gelap"}
            </Button>
          ))}
        </div>
        <div
          className={`mt-3 rounded-md border p-3 text-sm transition-colors ${
            isDark ? "border-gray-700 bg-gray-900 text-gray-100" : "border-gray-200 bg-white text-gray-800"
          }`}
        >
          Pratinjau tema {isDark ? "gelap" : "terang"}
        </div>
      </div>

      <div>
        <Text fontSize="sm" fontWeight="medium" mb={2}>
          Catatan <Badge colorPalette="green" variant="subtle">tersimpan</Badge>
        </Text>
        <Textarea
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Ketik sesuatu, lalu muat ulang halaman"
        />
      </div>

      <div>
        <Text fontSize="sm" fontWeight="medium" mb={2}>
          Judul draf <Badge colorPalette="gray" variant="subtle">tidak tersimpan</Badge>
        </Text>
        <Input
          value={draftTitle}
          onChange={(event) => setDraftTitle(event.target.value)}
          placeholder="Hilang saat halaman dimuat ulang"
        />
      </div>
    </Stack>
  );
};

/** Menampilkan isi localStorage secara langsung dan status hydration */
const StorageInspector = () => {
  const state = usePersistDemoStore();
  const hasHydrated = usePersistDemoStore((s) => s.hasHydrated);

  const raw = typeof window === "undefined" ? null : localStorage.getItem(PERSIST_DEMO_KEY);
  const pretty = raw ? JSON.stringify(JSON.parse(raw), null, 2) : "(kosong)";

  return (
    <Stack gap={3}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Text>Kunci:</Text>
        <code className="rounded bg-gray-100 dark:bg-white/10 px-2 py-0.5">{PERSIST_DEMO_KEY}</code>
        <Badge colorPalette="blue" variant="subtle">versi {PERSIST_DEMO_VERSION}</Badge>
        <Badge colorPalette={hasHydrated ? "green" : "orange"} variant="subtle">
          {hasHydrated ? "sudah dimuat dari storage" : "memuat..."}
        </Badge>
        <Badge colorPalette="gray" variant="subtle">{state.cars.length} mobil</Badge>
      </div>
      <pre className="max-h-64 overflow-auto rounded-lg bg-gray-900 p-3 text-xs leading-relaxed text-gray-100">
        {pretty}
      </pre>
    </Stack>
  );
};

/** Aksi untuk memuat ulang dan menghapus data tersimpan */
const StorageActions = () => {
  const [message, setMessage] = useState<string | null>(null);
  const resetData = usePersistDemoStore((state) => state.resetData);

  return (
    <Stack gap={3}>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await usePersistDemoStore.persist.rehydrate();
            setMessage("Data dimuat ulang dari localStorage.");
          }}
        >
          Muat ulang dari storage
        </Button>
        <Button
          size="sm"
          variant="outline"
          colorPalette="orange"
          onClick={() => {
            usePersistDemoStore.persist.clearStorage();
            setMessage("Kunci dihapus dari localStorage. State di memori masih ada sampai halaman dimuat ulang.");
          }}
        >
          Hapus dari storage
        </Button>
        <Button
          size="sm"
          colorPalette="red"
          variant="ghost"
          onClick={() => {
            resetData();
            setMessage("State dikembalikan ke nilai awal. Storage ikut diperbarui.");
          }}
        >
          Reset data
        </Button>
      </div>
      {message && (
        <Text fontSize="sm" color="fg.muted">
          {message}
        </Text>
      )}
    </Stack>
  );
};

/* ================= HALAMAN ================= */

const DocStateManagementPersistant = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Persist: state yang bertahan setelah reload"
        description={
          <>
            Middleware <code>persist</code> menyimpan state ke localStorage setiap kali berubah, dan memuatnya
            kembali saat aplikasi dibuka. Tambahkan mobil, lalu muat ulang halaman.
          </>
        }
        code={`import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const usePersistDemoStore = create<State>()(
  persist(
    (set) => ({
      cars: [],
      addCar: (name, color) =>
        set((state) => ({ cars: [...state.cars, { id: uuid(), name, color }] })),
      // ...
    }),
    {
      name: "doc-persist-demo",            // kunci di localStorage
      storage: createJSONStorage(() => localStorage),
    },
  ),
);`}
      >
        <CarList />
      </DocExample>

      <DocExample
        title="2. partialize: pilih field yang disimpan"
        description={
          <>
            <code>partialize</code> menentukan field mana yang masuk ke storage. Tema dan catatan disimpan,
            sedangkan judul draf tidak. Coba isi keduanya lalu muat ulang halaman.
          </>
        }
        code={`{
  name: "doc-persist-demo",
  partialize: (state) => ({
    cars: state.cars,
    theme: state.theme,
    notes: state.notes,
    // draftTitle dan hasHydrated sengaja tidak disimpan
  }),
}`}
      >
        <Settings />
      </DocExample>

      <DocExample
        title="3. Inspektur storage"
        description={
          <>
            Isi localStorage ditampilkan langsung. <code>hasHydrated</code> diset ke <code>true</code> lewat{" "}
            <code>onRehydrateStorage</code> setelah data selesai dimuat, sehingga UI bisa menunggu sebelum menampilkan
            data.
          </>
        }
        code={`{
  name: "doc-persist-demo",
  onRehydrateStorage: () => (state) => {
    state?.setHasHydrated(true);
  },
}

// Membaca status di komponen
const hasHydrated = usePersistDemoStore((s) => s.hasHydrated);
if (!hasHydrated) return <Spinner />;`}
      >
        <StorageInspector />
      </DocExample>

      <DocExample
        title="4. Muat ulang, hapus, dan reset"
        description={
          <>
            API <code>persist</code> menyediakan <code>rehydrate()</code> untuk memuat ulang dari storage dan{" "}
            <code>clearStorage()</code> untuk menghapus kunci. Keduanya tidak mengubah state di memori kecuali
            dipanggil bersama aksi reset.
          </>
        }
        code={`// Memuat ulang dari localStorage
await usePersistDemoStore.persist.rehydrate();

// Menghapus kunci dari localStorage (state di memori tidak berubah)
usePersistDemoStore.persist.clearStorage();

// Mengembalikan state ke nilai awal, storage ikut diperbarui
usePersistDemoStore.getState().resetData();`}
      >
        <StorageActions />
      </DocExample>

      <DocExample
        title="5. Migrasi versi"
        description={
          <>
            Saat struktur data berubah, naikkan <code>version</code>. Fungsi <code>migrate</code> dipanggil dengan
            data lama dan versinya, sehingga data di storage bisa diubah ke bentuk baru. Contoh ini menambahkan{" "}
            <code>theme</code> untuk data versi 1. Versi saat ini: <strong>{PERSIST_DEMO_VERSION}</strong>.
          </>
        }
        code={`{
  version: 2,
  migrate: (persisted, fromVersion) => {
    const data = persisted as Partial<State>;
    if (fromVersion < 2) {
      // v1 belum punya theme, beri nilai default
      return { ...data, theme: data.theme ?? "light" };
    }
    return data as State;
  },
}`}
      >
        <Text fontSize="sm" color="fg.muted">
          Tanpa <code>migrate</code>, data versi lama bisa membuat aplikasi error karena bentuknya tidak sesuai.
          Naikkan <code>version</code> setiap kali bentuk data yang disimpan berubah.
        </Text>
      </DocExample>

      <DocExample
        title="6. Catatan penting"
        description="Hal-hal yang perlu diperhatikan saat memakai persist di aplikasi nyata."
        code={`// Jangan simpan data sensitif (token, password) ke localStorage.
// Batas kapasitas localStorage sekitar 5 MB per origin.
// Untuk data besar, pakai createJSONStorage dengan storage lain (mis. IndexedDB).
// Gunakan skipHydration: true bila rehydrate harus dipicu manual.`}
      >
        <ul className="list-disc space-y-2 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Jangan menyimpan data sensitif seperti token atau password ke localStorage.</li>
          <li>localStorage berkapasitas sekitar 5 MB per origin. Untuk data besar, pertimbangkan storage lain.</li>
          <li>Gunakan <code>partialize</code> agar hanya data yang perlu bertahan yang disimpan.</li>
          <li>Naikkan <code>version</code> dan tulis <code>migrate</code> saat bentuk data berubah.</li>
          <li>Gunakan <code>hasHydrated</code> untuk menunda render sampai data dari storage siap.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocStateManagementPersistant;
