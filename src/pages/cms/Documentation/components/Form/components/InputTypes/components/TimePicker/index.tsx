import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";

import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocInputTimePicker = () => {
  const [start, setStart] = useState("09:00");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar (terkontrol)"
        description={
          <>
            <code>BaseTimePicker</code> memilih jam dalam format 24 jam <code>HH:mm</code>. Nilai yang dikirim ke{" "}
            <code>onChange</code> berupa string.
          </>
        }
        code={`import BaseTimePicker from "@/components/shared/atoms/BaseTimePicker";

const [start, setStart] = useState("09:00");

<BaseTimePicker value={start} onChange={setStart} />`}
      >
        <Stack gap={3} maxW="xs">
          <BaseTimePicker value={start} onChange={setStart} />
          <Text fontSize="sm" color="fg.muted">
            Nilai: <code>{start}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Batas dan langkah menit"
        description={
          <>
            <code>min</code> dan <code>max</code> membatasi jam yang bisa dipilih. <code>stepMinutes</code> mengatur
            kelipatan menit, misalnya 15 untuk per seperempat jam.
          </>
        }
        code={`<BaseTimePicker value={start} onChange={setStart} min="08:00" max="17:00" stepMinutes={15} />`}
      >
        <BaseTimePicker value={start} onChange={setStart} min="08:00" max="17:00" stepMinutes={15} />
      </DocExample>

      <DocExample
        title="3. Ukuran dan disabled"
        description={
          <>
            <code>size</code> bisa <code>xs</code> sampai <code>xl</code>. <code>disabled</code> menonaktifkan input.
          </>
        }
        code={`<BaseTimePicker size="sm" value="10:30" onChange={() => {}} />
<BaseTimePicker size="lg" value="13:15" onChange={() => {}} />
<BaseTimePicker disabled value="18:00" onChange={() => {}} />`}
      >
        <Stack gap={3} maxW="xs">
          <BaseTimePicker size="sm" value="10:30" onChange={() => undefined} />
          <BaseTimePicker size="lg" value="13:15" onChange={() => undefined} />
          <BaseTimePicker disabled value="18:00" onChange={() => undefined} />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props BaseTimePicker."
        code={`interface BaseTimePickerProps {
  value?: string;               // "HH:mm"
  onChange?: (value: string) => void;
  min?: string;                 // "HH:mm"
  max?: string;                 // "HH:mm"
  stepMinutes?: number;         // default 1
  disabled?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  width?: string | number;
  name?: string;
  id?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Format nilai selalu <code>HH:mm</code> dengan jam 24 jam, misalnya "08:30" atau "17:00".</li>
          <li><code>stepMinutes</code> default 1 menit.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocInputTimePicker;
