import { HStack, Stack } from "@chakra-ui/react";

import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

const DocMiscLoaderSpiner = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Ukuran"
        description={
          <>
            Lima ukuran: <code>xs</code>, <code>sm</code>, <code>md</code> (default), <code>lg</code>, dan{" "}
            <code>xl</code>.
          </>
        }
        code={`import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";

<BaseLoaderSpiner size="xs" />
<BaseLoaderSpiner size="md" />
<BaseLoaderSpiner size="xl" />`}
      >
        <HStack gap={6}>
          {SIZES.map((size) => (
            <BaseLoaderSpiner key={size} size={size} />
          ))}
        </HStack>
      </DocExample>

      <DocExample
        title="2. Label dan warna"
        description={
          <>
            <code>label</code> menampilkan teks di samping spinner. <code>color</code> mengubah warnanya memakai
            token Chakra.
          </>
        }
        code={`<BaseLoaderSpiner label="Memuat data..." />
<BaseLoaderSpiner color="green.500" label="Menyimpan..." />`}
      >
        <Stack gap={4}>
          <BaseLoaderSpiner label="Memuat data..." />
          <BaseLoaderSpiner color="green.500" label="Menyimpan..." />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Di tengah area"
        description={
          <>
            <code>centered</code> memusatkan spinner di dalam area parent, cocok untuk memuat seluruh panel.
          </>
        }
        code={`<div className="h-40">
  <BaseLoaderSpiner centered label="Memuat..." />
</div>`}
      >
        <div className="h-40 rounded-lg border border-dashed border-gray-300 dark:border-white/20">
          <BaseLoaderSpiner centered label="Memuat..." />
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocMiscLoaderSpiner;
