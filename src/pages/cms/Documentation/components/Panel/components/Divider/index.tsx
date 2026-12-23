import { Stack, Text } from "@chakra-ui/react";

import BaseDivider from "@/components/shared/atoms/BaseDivider";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocPanelDivider = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Horizontal"
        description={
          <>
            <code>BaseDivider</code> membuat garis pemisah. Defaultnya horizontal dengan ketebalan 1 piksel.
          </>
        }
        code={`import BaseDivider from "@/components/shared/atoms/BaseDivider";

<BaseDivider />`}
      >
        <BaseDivider />
      </DocExample>

      <DocExample
        title="2. Ketebalan, warna, dan jarak"
        description={
          <>
            <code>thickness</code> dalam piksel, <code>colorClass</code> kelas warna Tailwind, dan{" "}
            <code>marginClass</code> untuk jarak atas dan bawah.
          </>
        }
        code={`<BaseDivider thickness={2} colorClass="bg-blue-500" marginClass="my-6" />`}
      >
        <BaseDivider thickness={2} colorClass="bg-blue-500" marginClass="my-6" />
        <BaseDivider thickness={2} colorClass="bg-green-500" marginClass="my-6" />
      </DocExample>

      <DocExample
        title="3. Vertikal"
        description={
          <>
            Gunakan <code>orientation="vertical"</code> di antara item sebaris, dengan <code>height</code> untuk
            panjangnya.
          </>
        }
        code={`<div className="flex items-center">
  <div>Item A</div>
  <BaseDivider orientation="vertical" thickness={2} colorClass="bg-gray-300" height="40px" className="mx-4" />
  <div>Item B</div>
</div>`}
      >
        <div className="flex items-center">
          <Text>Item A</Text>
          <BaseDivider orientation="vertical" thickness={2} colorClass="bg-gray-300 dark:bg-white/20" height="40px" className="mx-4" />
          <Text>Item B</Text>
          <BaseDivider orientation="vertical" thickness={2} colorClass="bg-gray-300 dark:bg-white/20" height="40px" className="mx-4" />
          <Text>Item C</Text>
        </div>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props BaseDivider."
        code={`interface BaseDividerProps {
  orientation?: "horizontal" | "vertical";  // default "horizontal"
  thickness?: number;                       // piksel
  colorClass?: string;                      // kelas Tailwind, mis. "bg-gray-300"
  marginClass?: string;                     // mis. "my-6"
  className?: string;
  height?: string | number;                 // untuk vertikal
  width?: string | number;                  // untuk horizontal
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Gunakan <code>colorClass</code> dengan kelas Tailwind, bukan warna langsung.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelDivider;
