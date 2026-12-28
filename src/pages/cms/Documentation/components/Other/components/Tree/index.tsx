import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { Building2, FileText, Image, User } from "lucide-react";

import UITree, { type UITreeNode } from "@/components/shared/molecules/UITree";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const FILES: UITreeNode[] = [
  {
    value: "dokumen",
    label: "Dokumen",
    children: [
      {
        value: "dokumen/laporan",
        label: "Laporan",
        children: [
          { value: "dokumen/laporan/q3.pdf", label: "q3.pdf" },
          { value: "dokumen/laporan/q4.pdf", label: "q4.pdf" },
        ],
      },
      { value: "dokumen/kontrak.docx", label: "kontrak.docx" },
      { value: "dokumen/rahasia.docx", label: "rahasia.docx (terkunci)", disabled: true },
    ],
  },
  { value: "gambar", label: "Gambar", children: [{ value: "gambar/logo.png", label: "logo.png" }] },
  { value: "catatan.txt", label: "catatan.txt" },
];

const PERMISSIONS: UITreeNode[] = [
  {
    value: "users",
    label: "Pengguna",
    children: [
      { value: "users.view", label: "Lihat" },
      { value: "users.create", label: "Tambah" },
      { value: "users.delete", label: "Hapus" },
    ],
  },
  {
    value: "posts",
    label: "Artikel",
    children: [
      { value: "posts.view", label: "Lihat" },
      { value: "posts.publish", label: "Terbitkan" },
    ],
  },
];

const ORGANIZATION: UITreeNode[] = [
  {
    value: "jakarta",
    label: "Cabang Jakarta",
    icon: <Building2 />,
    children: [
      { value: "budi", label: "Budi Santoso", icon: <User /> },
      { value: "brosur", label: "Brosur cabang", icon: <FileText /> },
      { value: "foto", label: "Foto kantor", icon: <Image /> },
    ],
  },
];

const PROPS_ROWS: DocPropsRow[] = [
  { name: "nodes", type: "UITreeNode[]", defaultValue: "wajib diisi", note: "Data tree." },
  { name: "ariaLabel", type: "string", defaultValue: "wajib diisi", note: "Nama tree untuk pembaca layar." },
  { name: "value", type: "string[]", note: "Node terpilih, terkontrol." },
  { name: "defaultValue", type: "string[]", defaultValue: "[]", note: "Node terpilih di awal." },
  { name: "onChange", type: "(value: string[]) => void", note: "Dipanggil saat pilihan berubah." },
  { name: "selectionMode", type: '"single" | "multiple"', defaultValue: '"single"', note: "multiple memilih beberapa node dengan Ctrl atau Shift." },
  { name: "expandedValue", type: "string[]", note: "Cabang yang terbuka, terkontrol." },
  { name: "defaultExpandedValue", type: "string[]", defaultValue: "[]", note: "Cabang yang terbuka di awal." },
  { name: "defaultExpandAll", type: "boolean", defaultValue: "false", note: "Buka semua cabang di awal." },
  { name: "onExpandedChange", type: "(value: string[]) => void", note: "Dipanggil saat cabang dibuka atau ditutup." },
  { name: "expandOnClick", type: "boolean", defaultValue: "true", note: "Klik baris cabang ikut membukanya." },
  { name: "isCheckable", type: "boolean", defaultValue: "false", note: "Tampilkan checkbox. Mencentang cabang ikut mencentang semua isinya." },
  { name: "checkedValue", type: "string[]", note: "Node yang dicentang, terkontrol. Hanya berisi node paling bawah." },
  { name: "defaultCheckedValue", type: "string[]", defaultValue: "[]", note: "Node yang dicentang di awal." },
  { name: "onCheckedChange", type: "(value: string[]) => void", note: "Dipanggil saat centang berubah." },
  { name: "showIcons", type: "boolean", defaultValue: "true", note: "Tampilkan ikon folder/berkas." },
  { name: "showIndentGuide", type: "boolean", defaultValue: "true", note: "Tampilkan garis bantu tingkat." },
  { name: "size", type: '"xs" | "sm" | "md"', defaultValue: '"md"', note: "Kerapatan baris." },
  { name: "variant", type: '"subtle" | "solid"', defaultValue: '"subtle"', note: "Gaya baris terpilih." },
  { name: "colorPalette", type: "string", defaultValue: '"gray"', note: "Warna baris terpilih." },
];

const NODE_ROWS: DocPropsRow[] = [
  { name: "value", type: "string", defaultValue: "wajib diisi", note: "Harus unik di seluruh tree." },
  { name: "label", type: "string", defaultValue: "wajib diisi", note: "Teks node. Juga dipakai untuk pencarian dengan mengetik." },
  { name: "icon", type: "ReactNode", note: "Mengganti ikon folder/berkas bawaan." },
  { name: "disabled", type: "boolean", defaultValue: "false", note: "Node tidak bisa dipilih." },
  { name: "children", type: "UITreeNode[]", note: "Isi cabang. Boleh bertingkat tanpa batas." },
];

const ALL_FOLDERS = ["dokumen", "dokumen/laporan", "gambar"];

const DocOtherTree = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState<string[]>(["users.view"]);
  const [expanded, setExpanded] = useState<string[]>(["dokumen"]);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UITree</code> menampilkan data bertingkat. Klik cabang untuk membukanya, dan klik node untuk memilihnya.
          </>
        }
        code={`import UITree, { type UITreeNode } from "@/components/shared/molecules/UITree";

const nodes: UITreeNode[] = [
  {
    value: "dokumen",
    label: "Dokumen",
    children: [
      { value: "dokumen/kontrak.docx", label: "kontrak.docx" },
      { value: "dokumen/rahasia.docx", label: "rahasia.docx", disabled: true },
    ],
  },
  { value: "catatan.txt", label: "catatan.txt" },
];

<UITree ariaLabel="Berkas" nodes={nodes} value={selected} onChange={setSelected} />`}
      >
        <div className="max-w-sm">
          <UITree ariaLabel="Berkas" nodes={FILES} value={selected} onChange={setSelected} colorPalette="primary" />
        </div>
        <Text fontSize="sm" color="fg.muted">
          Terpilih: {selected.join(", ") || "-"}
        </Text>
      </DocExample>

      <DocExample
        title="2. Checkbox"
        description={
          <>
            <code>isCheckable</code> menampilkan checkbox, mis. untuk hak akses. Cabang tercentang sebagian jika hanya
            sebagian isinya yang dipilih.
          </>
        }
        code={`const [checked, setChecked] = useState(["users.view"]);

<UITree
  ariaLabel="Hak akses"
  nodes={permissions}
  isCheckable
  defaultExpandAll
  showIcons={false}
  checkedValue={checked}
  onCheckedChange={setChecked}
/>`}
      >
        <div className="max-w-sm">
          <UITree
            ariaLabel="Hak akses"
            nodes={PERMISSIONS}
            isCheckable
            defaultExpandAll
            showIcons={false}
            checkedValue={checked}
            onCheckedChange={setChecked}
          />
        </div>
        <Text fontSize="sm" color="fg.muted">
          Dicentang: {checked.join(", ") || "-"}
        </Text>
      </DocExample>

      <DocExample
        title="3. Buka dan tutup dari luar"
        description={
          <>
            Pakai <code>expandedValue</code> dan <code>onExpandedChange</code> untuk mengatur cabang yang terbuka.
          </>
        }
        code={`<Button onClick={() => setExpanded(allFolders)}>Buka semua</Button>
<Button onClick={() => setExpanded([])}>Tutup semua</Button>
<UITree ariaLabel="Berkas" nodes={nodes} expandedValue={expanded} onExpandedChange={setExpanded} />`}
      >
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setExpanded(ALL_FOLDERS)}>
            Buka semua
          </Button>
          <Button size="sm" variant="outline" onClick={() => setExpanded([])}>
            Tutup semua
          </Button>
        </div>
        <div className="max-w-sm">
          <UITree
            ariaLabel="Berkas, terkontrol"
            nodes={FILES}
            expandedValue={expanded}
            onExpandedChange={setExpanded}
            selectionMode="multiple"
          />
        </div>
      </DocExample>

      <DocExample
        title="4. Ikon dan ukuran"
        description={
          <>
            Isi <code>icon</code> di setiap node. Atur kerapatan dengan <code>size</code> dan gaya pilihan dengan{" "}
            <code>variant</code>.
          </>
        }
        code={`<UITree ariaLabel="Organisasi" nodes={[{ value: "jakarta", label: "Cabang Jakarta", icon: <Building2 />, children }]} size="sm" variant="solid" />`}
      >
        <div className="max-w-sm">
          <UITree
            ariaLabel="Organisasi"
            nodes={ORGANIZATION}
            defaultExpandAll
            defaultValue={["budi"]}
            size="sm"
            variant="solid"
            colorPalette="primary"
          />
        </div>
      </DocExample>

      <DocExample
        title="5. Parameter"
        description="Semua props UITree dan isi satu UITreeNode."
        code={`interface UITreeNode {
  value: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  children?: UITreeNode[];
}`}
      >
        <DocPropsTable caption="Props UITree" rows={PROPS_ROWS} />
        <DocPropsTable caption="UITreeNode" rows={NODE_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Panah atas/bawah berpindah node, kanan/kiri membuka dan menutup cabang, dan Enter memilih.</li>
          <li>
            Simpan <code>nodes</code> di luar komponen atau di <code>useMemo</code> supaya tree besar tidak dihitung ulang
            setiap render.
          </li>
          <li>
            Untuk struktur jabatan berbentuk bagan, pakai <code>AppOrgChart</code>.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherTree;
