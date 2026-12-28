import { useEffect, useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { useShallow } from "zustand/react/shallow";

import { useStateDemoStore } from "@/stores/stateDemoStore";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import CardPrimary from "./components/CardPrimary";
import CardSecondary from "./components/CardSecondary";

/* ================= CONTOH KECIL ================= */

/** Hanya membaca `count`. Komponen ini tidak ikut render saat `status` berubah. */
const CountDisplay = () => {
  const count = useStateDemoStore((state) => state.count);
  return <Text>Count: <code>{count}</code></Text>;
};

/** Hanya membaca `status` */
const StatusBadge = () => {
  const status = useStateDemoStore((state) => state.status);
  return <Text>Status: <code>{status ? "aktif" : "nonaktif"}</code></Text>;
};

/** Membaca beberapa nilai sekaligus dengan `useShallow` agar tidak render ulang tanpa alasan */
const Summary = () => {
  const { count, status, total } = useStateDemoStore(
    useShallow((state) => ({
      count: state.count,
      status: state.status,
      total: state.items.length,
    })),
  );
  return (
    <Text fontSize="sm" color="fg.muted">
      Ringkasan: count {count}, status {status ? "aktif" : "nonaktif"}, item {total}
    </Text>
  );
};

/** Nilai turunan: dihitung dari state, tidak disimpan ulang */
const Doubled = () => {
  const doubled = useStateDemoStore((state) => state.count * 2);
  return <Text>Dua kali count: <code>{doubled}</code></Text>;
};

/** Aksi yang dipanggil langsung dari luar React lewat getState() */
const outsideReactIncrement = () => {
  useStateDemoStore.getState().increment();
};

/** Daftar item dengan tambah dan hapus */
const ItemList = () => {
  const items = useStateDemoStore((state) => state.items);
  const addItem = useStateDemoStore((state) => state.addItem);
  const removeItem = useStateDemoStore((state) => state.removeItem);
  const [name, setName] = useState("");

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    addItem(trimmed);
    setName("");
  };

  return (
    <Stack gap={3}>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <input
          className="flex-1 rounded-md border border-gray-300 dark:border-white/20 px-3 py-1 text-sm"
          placeholder="Nama item"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-label="Nama item"
        />
        <Button type="submit" size="sm" colorPalette="primary">
          Tambah
        </Button>
      </form>

      {items.length === 0 ? (
        <Text fontSize="sm" color="fg.muted">Belum ada item.</Text>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between rounded-md bg-gray-50 dark:bg-white/5 px-3 py-1 text-sm">
              {item.name}
              <Button size="xs" variant="ghost" colorPalette="red" onClick={() => removeItem(item.id)}>
                Hapus
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Stack>
  );
};

/** Mencatat perubahan `count` lewat subscribe, di luar render */
const ChangeLog = () => {
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = useStateDemoStore.subscribe((state, previous) => {
      if (state.count === previous.count) return;
      const time = new Date().toLocaleTimeString("id-ID");
      setLog((prev) => [`${time}: ${previous.count} → ${state.count}`, ...prev].slice(0, 5));
    });
    return unsubscribe;
  }, []);

  return (
    <Stack gap={1}>
      {log.length === 0 ? (
        <Text fontSize="sm" color="fg.muted">Tekan + atau − untuk melihat perubahan.</Text>
      ) : (
        log.map((entry, index) => (
          <Text key={`${entry}-${index}`} fontSize="xs" color="fg.muted">
            {entry}
          </Text>
        ))
      )}
    </Stack>
  );
};

/* ================= HALAMAN ================= */

const DocStateManagementBasic = () => {
  const increment = useStateDemoStore((state) => state.increment);
  const decrement = useStateDemoStore((state) => state.decrement);
  const toggleStatus = useStateDemoStore((state) => state.toggleStatus);
  const reset = useStateDemoStore((state) => state.reset);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Berbagi state antar komponen"
        description={
          <>
            Dua komponen membaca dan mengubah nilai yang sama dari store. Perubahan di satu komponen langsung
            terlihat di komponen lainnya, tanpa props atau context.
          </>
        }
        code={`// stores/sampleStore.ts
export const useSampleStore = create<SampleState>()(
  persist((set) => ({ status: false, setStatus: (status) => set({ status }) }), { name: "sample-storage" })
);

// CardPrimary.tsx dan CardSecondary.tsx
const status = useSampleStore((state) => state.status);
const setStatus = useSampleStore((state) => state.setStatus);

<Button onClick={() => setStatus(!status)}>Toggle</Button>`}
      >
        <div className="flex flex-row gap-4">
          <CardPrimary />
          <CardSecondary />
        </div>
      </DocExample>

      <DocExample
        title="2. Selector: ambil bagian state saja"
        description={
          <>
            Selector membatasi komponen hanya membaca nilai yang dibutuhkan. Tekan <strong>+</strong> atau
            <strong>Toggle status</strong>, lalu perhatikan bahwa hanya bagian yang berubah yang ikut render.
          </>
        }
        code={`// Hanya membaca count
const count = useStateDemoStore((state) => state.count);

// Hanya membaca status
const status = useStateDemoStore((state) => state.status);`}
      >
        <Stack gap={2}>
          <CountDisplay />
          <StatusBadge />
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={decrement} aria-label="Kurangi">−</Button>
            <Button size="sm" colorPalette="primary" onClick={increment} aria-label="Tambah">+</Button>
            <Button size="sm" variant="outline" onClick={toggleStatus}>Toggle status</Button>
          </div>
        </Stack>
      </DocExample>

      <DocExample
        title="3. Beberapa nilai dengan useShallow"
        description={
          <>
            Mengambil beberapa nilai sekaligus dalam bentuk objek bisa membuat komponen render ulang setiap kali
            store berubah. <code>useShallow</code> membandingkan isi objek, bukan referensinya.
          </>
        }
        code={`import { useShallow } from "zustand/react/shallow";

const { count, status, total } = useStateDemoStore(
  useShallow((state) => ({
    count: state.count,
    status: state.status,
    total: state.items.length,
  })),
);`}
      >
        <Summary />
      </DocExample>

      <DocExample
        title="4. Nilai turunan (derived state)"
        description="Nilai yang bisa dihitung dari state cukup dihitung di selector. Tidak perlu disimpan di store."
        code={`const doubled = useStateDemoStore((state) => state.count * 2);`}
      >
        <Doubled />
      </DocExample>

      <DocExample
        title="5. Aksi: tambah dan hapus data list"
        description={
          <>
            Aksi (<code>addItem</code>, <code>removeItem</code>) didefinisikan di store. Komponen hanya memanggilnya,
            sehingga logika ubah data ada di satu tempat.
          </>
        }
        code={`const items = useStateDemoStore((state) => state.items);
const addItem = useStateDemoStore((state) => state.addItem);
const removeItem = useStateDemoStore((state) => state.removeItem);

addItem("Budi");
removeItem(item.id);

// di store
addItem: (name) =>
  set((state) => ({ items: [...state.items, { id: \`\${Date.now()}\`, name }] })),
removeItem: (id) =>
  set((state) => ({ items: state.items.filter((item) => item.id !== id) })),`}
      >
        <ItemList />
      </DocExample>

      <DocExample
        title="6. Mengubah state di luar komponen"
        description={
          <>
            Store bisa dibaca dan diubah di luar React dengan <code>getState()</code> dan <code>setState()</code>,
            misalnya di utilitas atau handler non-komponen.
          </>
        }
        code={`// di luar komponen
useStateDemoStore.getState().increment();
useStateDemoStore.setState({ count: 0 });

// membaca nilai terbaru tanpa subscribe
const current = useStateDemoStore.getState().count;`}
      >
        <div className="flex flex-col gap-2">
          <CountDisplay />
          <div>
            <Button size="sm" variant="outline" onClick={outsideReactIncrement}>
              Tambah dari luar React
            </Button>
          </div>
        </div>
      </DocExample>

      <DocExample
        title="7. Subscribe: mendengar perubahan"
        description={
          <>
            <code>subscribe</code> memanggil fungsi setiap kali store berubah. Berguna untuk logging, sinkronisasi,
            atau efek di luar render. Log di bawah mencatat lima perubahan terakhir.
          </>
        }
        code={`useEffect(() => {
  const unsubscribe = useStateDemoStore.subscribe((state, previous) => {
    if (state.count === previous.count) return;
    console.log(previous.count, "→", state.count);
  });
  return unsubscribe; // wajib dibersihkan saat komponen unmount
}, []);`}
      >
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={decrement}>−</Button>
            <Button size="sm" colorPalette="primary" onClick={increment}>+</Button>
          </div>
          <ChangeLog />
        </div>
      </DocExample>

      <DocExample
        title="8. Reset state"
        description="Reset mengembalikan semua nilai ke kondisi awal store."
        code={`const reset = useStateDemoStore((state) => state.reset);

<Button onClick={reset}>Reset</Button>

// di store
reset: () => set(INITIAL_STATE),`}
      >
        <div className="flex flex-col gap-2">
          <Text fontSize="sm" color="fg.muted">Jalankan contoh di atas, lalu tekan Reset.</Text>
          <div>
            <Button size="sm" colorPalette="red" variant="outline" onClick={reset}>
              Reset
            </Button>
          </div>
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocStateManagementBasic;
