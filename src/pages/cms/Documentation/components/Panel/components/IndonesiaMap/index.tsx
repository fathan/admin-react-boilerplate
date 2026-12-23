import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";
import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import AppIndonesiaMap, { type Province } from "@/components/shared/organisms/AppIndonesiaMap";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { ORDER_DATA, ORDER_JSON, PLANNED_COLOR, WAREHOUSE_COLOR, WAREHOUSE_DATA } from "./demoData";

const MAP_ROWS: DocPropsRow[] = [
  { name: "data", type: "ProvinceDatum[]", note: "Satu isi per provinsi. Yang tidak ada tampil sebagai tidak ada data. Wajib." },
  { name: "label", type: "string", note: "Nama peta untuk pembaca layar dan tabel. Wajib." },
  { name: "hoverColor", type: "string | (province, datum?) => string", defaultValue: '"#F59E0B"', note: "Warna provinsi saat di-hover." },
  { name: "valueLabel", type: "string", note: 'Arti nilainya, mis. "pesanan".' },
  { name: "formatValue", type: "(value) => string", defaultValue: "format Indonesia", note: "Untuk keterangan, legenda, dan tabel." },
  { name: "colors", type: "string[]", defaultValue: "lima tingkat biru", note: "Dari nilai rendah ke tinggi. Jumlahnya menentukan jumlah kelas." },
  { name: "breaks", type: "number[]", defaultValue: "dari data", note: "Batas antarkelas. Tanpa ini, tiap kelas berisi jumlah provinsi yang kurang lebih sama." },
  { name: "emptyColor", type: "string", defaultValue: "abu-abu", note: "Warna provinsi tanpa data." },
  { name: "renderTooltip", type: "(province, datum?) => ReactNode", note: "Ganti isi keterangan." },
  { name: "onSelect, selectedCode", type: "(province, datum?) => void, string", note: "Membuat provinsi bisa diklik, dan menandai yang terpilih." },
  { name: "legend", type: "{ label, color }[] | false", defaultValue: "dari data", note: "Isi sendiri untuk warna kategori, atau false untuk menyembunyikannya." },
  { name: "isLegendClickable", type: "boolean", defaultValue: "true", note: "Klik legenda untuk menyorot provinsinya. Yang lain disamarkan." },
  { name: "hasZoom", type: "boolean", defaultValue: "true", note: "Tombol + dan -, geser dengan menyeret, cubit di HP, dan Ctrl + roda mouse." },
  { name: "hasIslandFilter, hasTable", type: "boolean", defaultValue: "true", note: "Pilihan pulau, dan tombol untuk melihat data sebagai tabel." },
  { name: "className", type: "string", note: "Class tambahan. Lebar peta mengikuti wadahnya." },
];

const DATUM_ROWS: DocPropsRow[] = [
  { name: "code", type: "string", note: 'Kode Kemendagri, mis. "31" untuk DKI Jakarta. Wajib.' },
  { name: "name", type: "string", note: "Boleh dikosongkan. Hanya supaya datanya mudah dibaca, peta memakai nama bawaannya." },
  { name: "value", type: "number | null", note: "Menentukan warna provinsi. null berarti tidak ada data." },
  { name: "details", type: "{ label, value }[]", note: "Baris tambahan di keterangan dan tabel." },
  { name: "color", type: "string", note: "Warna tetap, mis. untuk kategori." },
  { name: "hoverColor", type: "string", note: "Warna hover khusus provinsi ini." },
];

const HoverColorDemo = () => {
  const [hoverColor, setHoverColor] = useState("#f59e0b");
  return (
    <div className="flex flex-col gap-6">
      <BaseColorPicker value={hoverColor} onChange={setHoverColor} />
      <AppIndonesiaMap label="Pesanan per provinsi" valueLabel="pesanan" data={ORDER_DATA} hoverColor={hoverColor} />
    </div>
  );
};

const SelectDemo = () => {
  const [selected, setSelected] = useState<Province | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="text-sm text-gray-700 dark:text-gray-300">
        {selected ? `Dipilih: ${selected.name} (kode ${selected.code})` : "Klik salah satu provinsi."}
      </p>
      <AppIndonesiaMap
        label="Pilih provinsi"
        valueLabel="pesanan"
        data={ORDER_DATA}
        selectedCode={selected?.code}
        onSelect={setSelected}
        hasTable={false}
        hoverColor={(_, datum) => ((datum?.value ?? 0) >= 10000 ? "#10b981" : "#ec4899")}
        renderTooltip={(province, datum) => (
          <p>
            <strong className="text-gray-900 dark:text-white">{province.name}</strong>
            <br />
            {(datum?.value ?? 0) >= 10000 ? "Target tercapai" : "Belum mencapai target"}
          </p>
        )}
      />
    </div>
  );
};

const IndonesiaMapDocumentation = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Data per provinsi dan warna hover"
      description="Arahkan kursor ke provinsi untuk melihat datanya. Perbesar dengan tombol + atau Ctrl + roda mouse, lalu seret untuk menggeser. Klik legenda untuk menyorot provinsinya, bisa lebih dari satu. Dengan keyboard: Tab, tombol panah, serta +, -, dan 0. Angkanya hanya contoh."
      code={`import data from "./orders.json"; // isi lengkapnya di bagian 4

<AppIndonesiaMap label="Pesanan per provinsi" valueLabel="pesanan" data={data} hoverColor="#f59e0b" />`}
    >
      <HoverColorDemo />
    </DocExample>

    <DocExample
      title="2. Pilih provinsi, warna hover sesuai data"
      description="Hover hijau jika pesanannya minimal 10.000, selain itu merah muda. Isi keterangannya juga diganti. Angkanya hanya contoh."
      code={`<AppIndonesiaMap
  label="Pilih provinsi"
  data={data}
  selectedCode={selected?.code}
  onSelect={setSelected}
  hoverColor={(province, datum) => ((datum?.value ?? 0) >= 10000 ? "#10b981" : "#ec4899")}
  renderTooltip={(province, datum) => <p>{province.name}</p>}
/>`}
    >
      <SelectDemo />
    </DocExample>

    <DocExample
      title="3. Warna kategori"
      description="Isi color pada datanya, dan jelaskan artinya lewat legend. Datanya hanya contoh."
      code={`<AppIndonesiaMap
  label="Lokasi gudang"
  data={[{ code: "31", color: "#0F6BFF", details: [{ label: "Gudang", value: "Aktif" }] }]}
  legend={[{ label: "Gudang aktif", color: "#0F6BFF" }, { label: "Rencana", color: "#F59E0B" }]}
  hoverColor="#8b5cf6"
  hasIslandFilter={false}
/>`}
    >
      <AppIndonesiaMap
        label="Lokasi gudang"
        data={WAREHOUSE_DATA}
        legend={[
          { label: "Gudang aktif", color: WAREHOUSE_COLOR },
          { label: "Rencana", color: PLANNED_COLOR },
        ]}
        hoverColor="#8b5cf6"
        hasIslandFilter={false}
      />
    </DocExample>

    <Card.Root>
      <Card.Header>
        <Card.Title>4. JSON lengkap 38 provinsi</Card.Title>
        <Card.Description>
          Data yang dipakai contoh 1 dan 2. Salin, lalu ganti value dan details dengan datamu. Kode provinsinya jangan
          diubah, karena itu yang mencocokkan data dengan peta. Angkanya hanya contoh.
        </Card.Description>
      </Card.Header>
      <Card.Body>
        <UICodeSnippet code={ORDER_JSON} language="json" fileName="orders.json" maxHeight="28rem" />
      </Card.Body>
    </Card.Root>

    <DocPropsTable caption="Props AppIndonesiaMap" rows={MAP_ROWS} />
    <DocPropsTable caption="Isi ProvinceDatum" rows={DATUM_ROWS} />
  </Stack>
);

export default IndonesiaMapDocumentation;
