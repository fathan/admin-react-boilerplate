import { Stack } from "@chakra-ui/react";

import UIDiffViewer from "@/components/shared/molecules/UIDiffViewer";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "before", type: "object | null", note: "Data lama. null jika data baru dibuat." },
  { name: "after", type: "object | null", note: "Data baru. null jika data dihapus." },
  { name: "labels", type: "Record<string, string>", note: "Nama field. Objek bertingkat memakai path bertitik, mis. address.city." },
  { name: "formatters", type: "Record<string, (value) => string>", note: "Format nilai per field, mis. Rupiah." },
  { name: "ignoreKeys", type: "string[]", note: "Field yang disembunyikan, mis. updated_at." },
  { name: "showUnchanged", type: "boolean", defaultValue: "false", note: "Tampilkan juga field yang tidak berubah." },
  { name: "emptyText", type: "string", defaultValue: '"Tidak ada perubahan"', note: "Teks saat kedua data sama." },
];

const BEFORE = {
  name: "Paket Tim",
  description: "Cocok untuk tim kecil sampai 10 pengguna.",
  price: 85000,
  is_active: false,
  tags: ["bulanan"],
  promo_code: "HEMAT10",
  support: { channel: "Email", hours: "08.00 sampai 17.00" },
  updated_at: "2026-12-01",
};

const AFTER = {
  name: "Paket Tim",
  description: "Cocok untuk tim menengah sampai 25 pengguna.",
  price: 95000,
  is_active: true,
  tags: ["bulanan", "populer"],
  promo_code: null,
  support: { channel: "Email dan chat", hours: "08.00 sampai 17.00" },
  updated_at: "2026-12-20",
};

const LABELS = {
  name: "Nama paket",
  description: "Deskripsi",
  price: "Harga",
  is_active: "Aktif",
  tags: "Tag",
  promo_code: "Kode promo",
  "support.channel": "Saluran bantuan",
  "support.hours": "Jam bantuan",
};

const FORMATTERS = { price: (value: unknown) => `Rp${Number(value).toLocaleString("id-ID")}` };
const IGNORE_KEYS = ["updated_at"];

const NEW_USER = { name: "Rani Kusuma", email: "rani@example.com", role: "Editor" };

const DocPanelDiffViewer = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>UIDiffViewer</code> membandingkan dua objek dan hanya menampilkan field yang berubah. Cocok untuk detail
          log aktivitas.
        </>
      }
      code={`import UIDiffViewer from "@/components/shared/molecules/UIDiffViewer";

<UIDiffViewer
  before={log.old_values}
  after={log.new_values}
  labels={{ price: "Harga", "support.channel": "Saluran bantuan" }}
  formatters={{ price: (value) => \`Rp\${Number(value).toLocaleString("id-ID")}\` }}
  ignoreKeys={["updated_at"]}
/>`}
    >
      <UIDiffViewer before={BEFORE} after={AFTER} labels={LABELS} formatters={FORMATTERS} ignoreKeys={IGNORE_KEYS} />
    </DocExample>

    <DocExample
      title="2. Data baru dan tanpa perubahan"
      description={
        <>
          Isi <code>before</code> dengan <code>null</code> untuk data yang baru dibuat, atau <code>after</code> untuk
          data yang dihapus.
        </>
      }
      code={`<UIDiffViewer before={null} after={user} />
<UIDiffViewer before={user} after={user} />`}
    >
      <UIDiffViewer before={null} after={NEW_USER} labels={{ name: "Nama", email: "Email", role: "Role" }} />
      <UIDiffViewer before={NEW_USER} after={NEW_USER} />
    </DocExample>

    <DocExample
      title="3. Props"
      description="Nilai null, undefined, teks kosong, dan array kosong dianggap sama, yaitu kosong."
      code={`<UIDiffViewer before={before} after={after} showUnchanged />`}
    >
      <DocPropsTable caption="UIDiffViewer" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocPanelDiffViewer;
