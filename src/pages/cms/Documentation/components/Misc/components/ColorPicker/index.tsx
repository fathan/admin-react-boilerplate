import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";

const usageSnippet = `import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";

const [color, setColor] = useState("#3b82f6");

<BaseColorPicker value={color} onChange={setColor} />`;

const DocMiscColorPicker = () => {
  const [color, setColor] = useState("#3b82f6");

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Warna label (terkontrol)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseColorPicker value={color} onChange={setColor} />
          <div className="mt-4 flex items-center gap-3 text-sm text-gray-700">
            <span className="inline-block w-6 h-6 rounded-md border border-gray-200" style={{ backgroundColor: color }} />
            Warna terpilih: <code>{color}</code>
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Preset khusus dan disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <Stack gap={4}>
            <BaseColorPicker defaultValue="#10b981" presets={["#10b981", "#f59e0b", "#ef4444"]} />
            <BaseColorPicker value="#64748b" presets={[]} disabled />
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
            <li><code>value</code> / <code>defaultValue</code> format hex 6 digit, mis. "#3b82f6".</li>
            <li><code>onChange(value: string)</code>: hanya dipanggil untuk hex yang valid.</li>
            <li><code>presets</code> (default: 10 warna umum), <code>disabled</code>.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscColorPicker;
