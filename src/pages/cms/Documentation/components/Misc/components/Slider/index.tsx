import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseSlider, { type BaseSliderValue } from "@/components/shared/atoms/BaseSlider";

const usageSnippet = `import BaseSlider from "@/components/shared/atoms/BaseSlider";

const [volume, setVolume] = useState<number>(40);

<BaseSlider label="Volume" value={volume} onChange={(v) => setVolume(v as number)} showValue />`;

const DocMiscSlider = () => {
  const [volume, setVolume] = useState<BaseSliderValue>(40);
  const [range, setRange] = useState<BaseSliderValue>([20, 70]);

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Nilai tunggal (terkontrol)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseSlider label="Volume" value={volume} onChange={setVolume} showValue />
          <p className="mt-3 text-sm text-gray-500">Nilai saat ini: {String(volume)}</p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Rentang (dua thumb)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseSlider label="Rentang harga" min={0} max={200} step={5} value={range} onChange={setRange} showValue />
          <p className="mt-3 text-sm text-gray-500">Rentang: {Array.isArray(range) ? range.join(" - ") : range}</p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Tidak terkontrol dan disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <Stack gap={4}>
            <BaseSlider label="Kecerahan" defaultValue={70} showValue />
            <BaseSlider label="Dinonaktifkan" defaultValue={30} disabled showValue />
          </Stack>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>value</code> / <code>defaultValue</code>: number atau [number, number] untuk rentang.</li>
            <li><code>onChange</code>: menerima nilai baru yang sama tipenya dengan <code>value</code>.</li>
            <li><code>min</code>, <code>max</code>, <code>step</code>, <code>label</code>, <code>showValue</code>, <code>disabled</code>, <code>width</code>.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscSlider;
