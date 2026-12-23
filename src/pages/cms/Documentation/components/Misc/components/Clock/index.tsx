import { Stack } from "@chakra-ui/react";

import BaseClock from "@/components/shared/atoms/BaseClock";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscClock = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseClock</code> menampilkan jam yang berjalan. Default formatnya <code>HH:mm:ss</code>, 24 jam.
          </>
        }
        code={`import BaseClock from "@/components/shared/atoms/BaseClock";

<BaseClock />`}
      >
        <BaseClock />
      </DocExample>

      <DocExample
        title="2. Format"
        description={
          <>
            <code>format</code> bisa <code>HH:mm:ss</code> (default) atau <code>HH:mm</code> untuk tanpa detik.
          </>
        }
        code={`<BaseClock format="HH:mm:ss" />
<BaseClock format="HH:mm" />`}
      >
        <Stack gap={2}>
          <BaseClock format="HH:mm:ss" />
          <BaseClock format="HH:mm" />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Dengan tanggal"
        description={
          <>
            <code>showDate</code> menampilkan hari dan tanggal lengkap di atas jam.
          </>
        }
        code={`<BaseClock format="HH:mm" showDate />`}
      >
        <BaseClock format="HH:mm" showDate />
      </DocExample>

      <DocExample
        title="4. Catatan"
        description="Perilaku komponen yang perlu diketahui."
        code={`// Jam diperbarui tepat di awal setiap detik.
// Timer dibersihkan saat komponen unmount, tidak ada kebocoran memori.`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Jam diperbarui tepat di awal setiap detik, jadi tidak bergeser.</li>
          <li>Timer dibersihkan saat komponen dilepas dari layar.</li>
          <li>Tanggal memakai pola "EEEE, d MMMM yyyy" dari date-fns tanpa locale, sehingga nama hari dan bulan berbahasa Inggris.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscClock;
