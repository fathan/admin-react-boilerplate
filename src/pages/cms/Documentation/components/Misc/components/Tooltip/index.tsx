import { Card, IconButton, Stack } from "@chakra-ui/react";
import { Info, Save, Trash2 } from "lucide-react";

import BaseTooltip, { type BaseTooltipPlacement } from "@/components/shared/atoms/BaseTooltip";
import BaseButton from "@/components/shared/atoms/BaseButton";

const placements: BaseTooltipPlacement[] = [
  "top",
  "top-start",
  "top-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
  "right",
  "right-start",
  "right-end",
];

const propsTable: { name: string; type: string; def: string; desc: string }[] = [
  { name: "content", type: "ReactNode", def: "-", desc: "Isi tooltip. Wajib diisi." },
  { name: "children", type: "ReactNode", def: "-", desc: "Trigger, harus satu elemen yang menerima ref (button, IconButton, span)." },
  { name: "placement", type: "BaseTooltipPlacement", def: '"top"', desc: "Posisi tooltip: top/bottom/left/right, dengan suffix -start atau -end." },
  { name: "showArrow", type: "boolean", def: "false", desc: "Menampilkan panah kecil di tooltip." },
  { name: "openDelay", type: "number", def: "300", desc: "Delay (ms) sebelum tooltip muncul." },
  { name: "closeDelay", type: "number", def: "100", desc: "Delay (ms) sebelum tooltip hilang." },
  { name: "disabled", type: "boolean", def: "false", desc: "Menonaktifkan tooltip; children dirender apa adanya." },
  { name: "portalled", type: "boolean", def: "true", desc: "Render tooltip lewat Portal ke document.body." },
];

const usageSnippet = `import BaseTooltip from "@/components/shared/atoms/BaseTooltip";

<BaseTooltip content="Hapus data" placement="bottom" showArrow>
  <IconButton aria-label="Hapus">
    <Trash2 className="w-4 h-4" />
  </IconButton>
</BaseTooltip>`;

const DocMiscTooltip = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Default</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseTooltip content="Tooltip default (muncul di atas)">
            <BaseButton>Hover saya</BaseButton>
          </BaseTooltip>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Placement</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {placements.map(placement => (
              <BaseTooltip key={placement} content={`placement="${placement}"`} placement={placement}>
                <BaseButton variant="outline" size="sm">{placement}</BaseButton>
              </BaseTooltip>
            ))}
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Dengan panah (showArrow)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseTooltip content="Tooltip dengan panah" showArrow placement="right">
            <BaseButton variant="outline">Hover saya</BaseButton>
          </BaseTooltip>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Icon button</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="flex gap-2">
            <BaseTooltip content="Simpan" placement="bottom" showArrow>
              <IconButton aria-label="Simpan" variant="ghost">
                <Save className="w-4 h-4" />
              </IconButton>
            </BaseTooltip>
            <BaseTooltip content="Hapus data" placement="bottom" showArrow>
              <IconButton aria-label="Hapus" variant="ghost" colorPalette="red">
                <Trash2 className="w-4 h-4" />
              </IconButton>
            </BaseTooltip>
            <BaseTooltip content="Informasi tambahan" placement="bottom" showArrow>
              <IconButton aria-label="Info" variant="ghost">
                <Info className="w-4 h-4" />
              </IconButton>
            </BaseTooltip>
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Delay</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseTooltip content="Muncul cepat (0 ms)" openDelay={0} closeDelay={0}>
            <BaseButton variant="outline">Tanpa delay</BaseButton>
          </BaseTooltip>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseTooltip content="Tidak akan muncul" disabled>
            <BaseButton variant="outline">Tanpa tooltip</BaseButton>
          </BaseTooltip>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Trigger disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <p className="text-sm text-gray-500 mb-3">
            Tombol yang disabled tidak menerima hover, jadi bungkus dengan{" "}
            <code>span</code> agar tooltip tetap bisa muncul.
          </p>
          <BaseTooltip content="Lengkapi form terlebih dahulu" placement="top">
            <span className="inline-flex">
              <BaseButton disabled>Kirim</BaseButton>
            </span>
          </BaseTooltip>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto">
            <code>{usageSnippet}</code>
          </pre>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Props</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-2 pr-4 font-semibold">Prop</th>
                  <th className="py-2 pr-4 font-semibold">Tipe</th>
                  <th className="py-2 pr-4 font-semibold">Default</th>
                  <th className="py-2 font-semibold">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {propsTable.map(row => (
                  <tr key={row.name} className="border-b border-gray-100 align-top">
                    <td className="py-2 pr-4"><code>{row.name}</code></td>
                    <td className="py-2 pr-4"><code>{row.type}</code></td>
                    <td className="py-2 pr-4"><code>{row.def}</code></td>
                    <td className="py-2">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscTooltip;
