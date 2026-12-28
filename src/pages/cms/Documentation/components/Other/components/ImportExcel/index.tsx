import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";
import { z } from "zod";

import AppImportDialog, { type ImportColumn } from "@/components/shared/organisms/AppImportDialog";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { sleep } from "@/utils/global.utils";

const columns: ImportColumn[] = [
  { key: "sku", header: "SKU", example: "BRG-001" },
  { key: "name", header: "Nama", example: "Kursi Kantor" },
  { key: "price", header: "Harga", example: "750000" },
];

const schema = z.object({
  sku: z.string().min(1, "SKU wajib diisi"),
  name: z.string().min(1, "Nama wajib diisi"),
  price: z.coerce.number({ error: "Harga harus angka" }).positive("Harga harus lebih dari 0"),
});

const DocOtherImportExcel = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppImportDialog</code> membaca file Excel (.xlsx) atau CSV, menampilkan baris yang salah, lalu menyimpan
            baris yang valid. Unduh template-nya, isi beberapa baris, dan coba di sini. Baris dengan SKU{" "}
            <code>BRG-001</code> sengaja ditolak, seolah-olah sudah ada di server.
          </>
        }
        code={`import AppImportDialog, { type ImportColumn } from "@/components/shared/organisms/AppImportDialog";

const columns: ImportColumn[] = [
  { key: "sku", header: "SKU", example: "BRG-001" },
  { key: "name", header: "Nama", example: "Kursi Kantor" },
  { key: "price", header: "Harga", example: "750000" },
];

// Semua sel masuk sebagai teks, jadi ubah tipenya di schema
const schema = z.object({
  sku: z.string().min(1, "SKU wajib diisi"),
  name: z.string().min(1, "Nama wajib diisi"),
  price: z.coerce.number({ error: "Harga harus angka" }).positive("Harga harus lebih dari 0"),
});

<AppImportDialog
  open={open}
  onOpenChange={setOpen}
  title="Import produk"
  columns={columns}
  schema={schema}
  uniqueKey="sku"
  templateName="template-produk"
  onImport={async (rows) => {
    const { data } = await api.post("/cms/products/import", { rows: rows.map((row) => row.data) });
    return data.failures; // [{ rowNumber: 5, message: "SKU sudah dipakai" }]
  }}
/>`}
      >
        <Button colorPalette="primary" onClick={() => setIsOpen(true)}>
          Import produk
        </Button>
        <AppImportDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          title="Import produk"
          columns={columns}
          schema={schema}
          uniqueKey="sku"
          templateName="template-produk"
          onImport={async (rows, onProgress) => {
            for (let done = 1; done <= rows.length; done++) {
              await sleep(60);
              onProgress(done);
            }
            return rows
              .filter(({ data }) => data.sku === "BRG-001")
              .map(({ rowNumber }) => ({ rowNumber, message: "SKU sudah dipakai" }));
          }}
        />
      </DocExample>

      <DocExample
        title="2. Tanpa endpoint import"
        description={
          <>
            Jika backend belum punya endpoint khusus, kirim satu per satu dengan <code>runForEach</code>. Kegagalan satu
            baris tidak menghentikan yang lain. Contoh lengkapnya ada di halaman Users.
          </>
        }
        code={`import { runForEach } from "@/utils/async.utils";

onImport={async (rows, onProgress) => {
  const failures = await runForEach(rows, ({ data }) => productService.create(data), { onProgress });

  return failures.map(({ item, error }) => ({
    rowNumber: item.rowNumber,
    message: getErrorMessage(error),
  }));
}}`}
      >
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Batasi <code>maxRows</code> untuk cara ini, karena Laravel umumnya membatasi jumlah request per menit.
        </p>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props AppImportDialog."
        code={`interface ImportColumn {
  key: string;             // nama field pada schema
  header: string;          // judul kolom di file, huruf besar/kecil dianggap sama
  isRequired?: boolean;    // default true
  example?: string;        // contoh isi di template
  isSecret?: boolean;      // disembunyikan di pratinjau, misalnya password
}

interface AppImportDialogProps<T> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  columns: ImportColumn[];
  schema: ZodType<T>;
  uniqueKey?: string;      // kolom yang isinya tidak boleh sama antarbaris
  maxRows?: number;        // default 1000
  templateName?: string;
  onImport: (
    rows: { rowNumber: number; data: T }[],
    onProgress: (doneCount: number) => void
  ) => Promise<{ rowNumber: number; message: string }[]>;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Hanya sheet pertama yang dibaca, dan baris pertama harus berisi judul kolom.</li>
          <li>
            Format lama <code>.xls</code> tidak didukung. Simpan ulang sebagai <code>.xlsx</code>.
          </li>
          <li>
            Angka lebih dari 15 digit, misalnya NIK, dibulatkan oleh Excel. Format kolomnya sebagai Text sebelum diisi.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherImportExcel;
