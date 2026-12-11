import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";

const periodOptions = [
  { label: "Harian", value: "day" },
  { label: "Mingguan", value: "week" },
  { label: "Bulanan", value: "month" },
];

const usageSnippet = `import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";

<BaseSegmentedControl
  options={[
    { label: "Harian", value: "day" },
    { label: "Mingguan", value: "week" },
  ]}
  value={period}
  onChange={setPeriod}
/>`;

const DocMiscSegmentedControl = () => {
  const [period, setPeriod] = useState("week");

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Pilihan periode (terkontrol)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseSegmentedControl options={periodOptions} value={period} onChange={setPeriod} />
          <p className="mt-3 text-sm text-gray-500">Dipilih: {period}</p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Ukuran dan disabled</Card.Title>
        </Card.Header>
        <Card.Body>
          <Stack gap={3} align="flex-start">
            <BaseSegmentedControl options={periodOptions} defaultValue="day" size="sm" />
            <BaseSegmentedControl options={periodOptions} defaultValue="day" size="lg" />
            <BaseSegmentedControl options={periodOptions} defaultValue="day" disabled />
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
            <li><code>options</code>: daftar {"{ label, value, disabled? }"}.</li>
            <li><code>value</code> / <code>defaultValue</code> dan <code>onChange(value: string)</code>.</li>
            <li><code>size</code> ("sm" | "md" | "lg"), <code>disabled</code>, <code>name</code>.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscSegmentedControl;
