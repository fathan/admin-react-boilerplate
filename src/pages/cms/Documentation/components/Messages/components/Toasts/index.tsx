import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";

import { Toaster, toaster } from "@/components/ui/toaster";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const TYPES = ["success", "error", "warning", "info"] as const;

/** Simulasi request ke server. `ok` menentukan apakah request berhasil. */
const fakeRequest = (ok: boolean, delay = 1200) =>
  new Promise<string>((resolve, reject) => {
    window.setTimeout(() => (ok ? resolve("Data tersimpan") : reject(new Error("Server tidak merespons"))), delay);
  });

const DocMessagesToasts = () => {
  const [lastUndo, setLastUndo] = useState<string | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            Panggil <code>toaster.create</code> dengan <code>title</code> dan/atau <code>description</code>. Toast
            tampil di pojok kanan bawah dan hilang otomatis.
          </>
        }
        code={`import { Toaster, toaster } from "@/components/ui/toaster";

// Sekali per halaman, letakkan di JSX
<Toaster />

// Memanggil toast
toaster.create({
  title: "Berhasil",
  description: "File tersimpan",
});`}
      >
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              toaster.create({
                title: "Berhasil",
                description: "File tersimpan",
              })
            }
          >
            Tampilkan toast
          </Button>
        </div>
      </DocExample>

      <DocExample
        title="2. Tipe"
        description={
          <>
            Atur <code>type</code> untuk warna dan ikon: <code>success</code>, <code>error</code>,{" "}
            <code>warning</code>, <code>info</code>, atau <code>loading</code>.
          </>
        }
        code={`toaster.create({ title: "Berhasil", type: "success" });
toaster.create({ title: "Gagal", type: "error" });
toaster.create({ title: "Perhatian", type: "warning" });
toaster.create({ title: "Informasi", type: "info" });`}
      >
        <div className="flex flex-wrap gap-2">
          {TYPES.map((type) => (
            <Button
              key={type}
              size="sm"
              variant="outline"
              onClick={() => toaster.create({ title: `Toast ${type}`, description: `Tipe: ${type}`, type })}
            >
              {type}
            </Button>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="3. Bisa ditutup dan durasi"
        description={
          <>
            <code>closable: true</code> menampilkan tombol X. <code>duration</code> mengatur lama toast tampil dalam
            milidetik.
          </>
        }
        code={`toaster.create({ description: "Bisa ditutup", closable: true });
toaster.create({ description: "Tampil 10 detik", duration: 10000 });`}
      >
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => toaster.create({ description: "File tersimpan", type: "info", closable: true })}
          >
            Bisa ditutup
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => toaster.create({ description: "Tampil 10 detik", type: "info", duration: 10000 })}
          >
            Durasi 10 detik
          </Button>
        </div>
      </DocExample>

      <DocExample
        title="4. Aksi pada toast"
        description={
          <>
            <code>action</code> menambahkan tombol di dalam toast. Klik <strong>Undo</strong> pada toast untuk
            melihat hasilnya di bawah.
          </>
        }
        code={`toaster.success({
  title: "Berhasil diperbarui",
  description: "File tersimpan ke server",
  action: {
    label: "Undo",
    onClick: () => undoLastChange(),
  },
});`}
      >
        <Stack gap={2}>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              toaster.success({
                title: "Berhasil diperbarui",
                description: "File tersimpan ke server",
                action: {
                  label: "Undo",
                  onClick: () => setLastUndo(new Date().toLocaleTimeString("id-ID")),
                },
              })
            }
          >
            Simpan dengan Undo
          </Button>
          {lastUndo && (
            <Text fontSize="sm" color="gray.600">
              Undo dijalankan pada <code>{lastUndo}</code>.
            </Text>
          )}
        </Stack>
      </DocExample>

      <DocExample
        title="5. Loading lalu hasil (promise)"
        description={
          <>
            <code>toaster.promise</code> menampilkan status <code>loading</code>, lalu berubah menjadi{" "}
            <code>success</code> atau <code>error</code> sesuai hasil promise. Ini cocok untuk request ke server.
          </>
        }
        code={`toaster.promise(saveData(), {
  loading: { title: "Menyimpan...", description: "Mohon tunggu" },
  success: { title: "Berhasil", description: "Data tersimpan" },
  error: { title: "Gagal", description: "Coba lagi nanti" },
});`}
      >
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            colorPalette="blue"
            onClick={() =>
              toaster.promise(fakeRequest(true), {
                loading: { title: "Menyimpan...", description: "Mohon tunggu" },
                success: { title: "Berhasil", description: "Data tersimpan" },
                error: { title: "Gagal", description: "Coba lagi nanti" },
              })
            }
          >
            Simpan (berhasil)
          </Button>
          <Button
            size="sm"
            variant="outline"
            colorPalette="red"
            onClick={() =>
              toaster.promise(fakeRequest(false), {
                loading: { title: "Menyimpan...", description: "Mohon tunggu" },
                success: { title: "Berhasil", description: "Data tersimpan" },
                error: { title: "Gagal", description: "Server tidak merespons" },
              })
            }
          >
            Simpan (gagal)
          </Button>
        </div>
      </DocExample>

      <DocExample
        title="6. Menutup toast"
        description={
          <>
            <code>create</code> mengembalikan <code>id</code>. Gunakan id itu untuk menutup satu toast, atau{" "}
            <code>dismiss()</code> tanpa argumen untuk menutup semuanya.
          </>
        }
        code={`const id = toaster.create({ description: "Tampil sampai ditutup", duration: 60000 });

toaster.dismiss(id);  // tutup satu toast
toaster.dismiss();    // tutup semua toast`}
      >
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const id = toaster.create({ description: "Tampil sampai ditutup", type: "info", duration: 60000 });
              setLastId(String(id));
            }}
          >
            Tampilkan toast lama
          </Button>
          <Button size="sm" variant="outline" onClick={() => lastId && toaster.dismiss(lastId)} disabled={!lastId}>
            Tutup toast terakhir
          </Button>
          <Button size="sm" variant="ghost" onClick={() => toaster.dismiss()}>
            Tutup semua
          </Button>
        </div>
      </DocExample>

      <Toaster />
    </Stack>
  );
};

export default DocMessagesToasts;
