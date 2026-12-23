import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocInputColorPicker = () => {
  const [color, setColor] = useState("#3b82f6");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BaseColorPicker</code> menggabungkan input warna native, kolom hex, dan swatch preset. Nilai berupa
            hex 6 digit, mis. <code>#3b82f6</code>.
          </>
        }
        code={`import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";

const [color, setColor] = useState("#3b82f6");

<BaseColorPicker value={color} onChange={setColor} />`}
      >
        <Stack gap={3}>
          <BaseColorPicker value={color} onChange={setColor} />
          <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
            <span className="inline-block h-6 w-6 rounded-md border border-gray-200 dark:border-white/10" style={{ backgroundColor: color }} />
            Warna terpilih: <code>{color}</code>
          </div>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Tidak terkontrol (defaultValue)"
        description={
          <>
            Pakai <code>defaultValue</code> jika parent tidak perlu tahu nilainya setiap saat.
          </>
        }
        code={`<BaseColorPicker defaultValue="#10b981" />`}
      >
        <BaseColorPicker defaultValue="#10b981" />
      </DocExample>

      <DocExample
        title="3. Preset"
        description={
          <>
            Secara default ada sepuluh warna preset. Ganti dengan daftar sendiri lewat <code>presets</code>, atau kosongkan
            dengan <code>presets={"{[]}"}</code> untuk menyembunyikannya.
          </>
        }
        code={`<BaseColorPicker defaultValue="#10b981" presets={["#10b981", "#f59e0b", "#ef4444"]} />
<BaseColorPicker defaultValue="#64748b" presets={[]} />`}
      >
        <Stack gap={4}>
          <BaseColorPicker defaultValue="#10b981" presets={["#10b981", "#f59e0b", "#ef4444"]} />
          <BaseColorPicker defaultValue="#64748b" presets={[]} />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Disabled"
        description="Nonaktifkan input agar nilai hanya ditampilkan."
        code={`<BaseColorPicker value="#64748b" disabled />`}
      >
        <BaseColorPicker value="#64748b" disabled />
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props dan perilaku onChange."
        code={`interface BaseColorPickerProps {
  value?: string;                 // hex 6 digit, mis. "#3b82f6"
  defaultValue?: string;
  onChange?: (value: string) => void;
  presets?: string[];             // default: 10 warna umum
  disabled?: boolean;
  id?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>onChange</code> hanya dipanggil jika nilai berformat <code>#rrggbb</code> yang valid, jadi ketikan setengah jadi tidak terkirim.</li>
          <li><code>presets</code> default berisi 10 warna: merah, oranye, kuning, hijau, cyan, biru, ungu, pink, abu-abu, dan hitam.</li>
          <li><code>disabled</code> menonaktifkan input native, kolom hex, dan swatch.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputColorPicker;
