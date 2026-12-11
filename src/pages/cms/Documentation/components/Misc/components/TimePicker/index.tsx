import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";

const usageSnippet = `import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";

const [start, setStart] = useState("09:00");

<BaseTimePicker value={start} onChange={setStart} min="08:00" max="17:00" stepMinutes={15} />`;

const DocMiscTimePicker = () => {
  const [start, setStart] = useState("09:00");

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Jam mulai (terkontrol)</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="max-w-xs">
            <BaseTimePicker value={start} onChange={setStart} min="08:00" max="17:00" stepMinutes={15} />
          </div>
          <p className="mt-3 text-sm text-gray-500">Nilai: {start || "(kosong)"}</p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Ukuran dan disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <Stack gap={3} className="max-w-xs">
            <BaseTimePicker size="sm" value="10:30" onChange={() => {}} />
            <BaseTimePicker size="lg" value="13:15" onChange={() => {}} />
            <BaseTimePicker disabled value="18:00" onChange={() => {}} />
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
            <li><code>value</code> dalam format "HH:mm", <code>onChange(value: string)</code>.</li>
            <li><code>min</code> / <code>max</code> dalam format "HH:mm", <code>stepMinutes</code> (default 1).</li>
            <li>Memakai input waktu bawaan browser dengan styling Chakra.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscTimePicker;
