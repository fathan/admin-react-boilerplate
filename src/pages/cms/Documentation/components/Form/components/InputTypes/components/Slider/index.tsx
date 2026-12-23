import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BaseSlider, { type BaseSliderValue } from "@/components/shared/atoms/BaseSlider";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocInputSlider = () => {
  const [volume, setVolume] = useState<BaseSliderValue>(40);
  const [range, setRange] = useState<BaseSliderValue>([50, 150]);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BaseSlider</code> memilih satu nilai dalam rentang <code>min</code> sampai <code>max</code>. Default
            rentangnya 0 sampai 100.
          </>
        }
        code={`import BaseSlider, { type BaseSliderValue } from "@/components/shared/atoms/BaseSlider";

const [volume, setVolume] = useState<BaseSliderValue>(40);

<BaseSlider label="Volume" value={volume} onChange={setVolume} showValue />`}
      >
        <Stack gap={3} maxW="md">
          <BaseSlider label="Volume" value={volume} onChange={setVolume} showValue />
          <Text fontSize="sm" color="fg.muted">
            Nilai: <code>{String(volume)}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Rentang (dua nilai)"
        description={
          <>
            Isi <code>value</code> dengan array dua angka untuk memilih rentang. Atur batas dan langkah dengan{" "}
            <code>min</code>, <code>max</code>, dan <code>step</code>.
          </>
        }
        code={`const [range, setRange] = useState<BaseSliderValue>([50, 150]);

<BaseSlider label="Rentang harga" min={0} max={200} step={5} value={range} onChange={setRange} showValue />`}
      >
        <Stack gap={3} maxW="md">
          <BaseSlider label="Rentang harga" min={0} max={200} step={5} value={range} onChange={setRange} showValue />
          <Text fontSize="sm" color="fg.muted">
            Rentang: <code>{Array.isArray(range) ? range.join(" – ") : range}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="3. Nilai awal dan disabled"
        description={
          <>
            <code>defaultValue</code> untuk nilai awal yang tidak dikontrol. <code>disabled</code> menonaktifkan
            geser.
          </>
        }
        code={`<BaseSlider label="Kecerahan" defaultValue={70} showValue />
<BaseSlider label="Dinonaktifkan" defaultValue={30} disabled showValue />`}
      >
        <Stack gap={4} maxW="md">
          <BaseSlider label="Kecerahan" defaultValue={70} showValue />
          <BaseSlider label="Dinonaktifkan" defaultValue={30} disabled showValue />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props BaseSlider."
        code={`interface BaseSliderProps {
  value?: number | [number, number];
  defaultValue?: number | [number, number];
  onChange?: (value: number | [number, number]) => void;
  min?: number;                 // default 0
  max?: number;                 // default 100
  step?: number;                // default 1
  label?: string;
  showValue?: boolean;          // tampilkan angka saat ini
  disabled?: boolean;
  width?: string | number;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Komponen bisa terkontrol (<code>value</code> dan <code>onChange</code>) atau tidak terkontrol (<code>defaultValue</code>).</li>
          <li>Untuk rentang, gunakan array dua angka sebagai nilai.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputSlider;
