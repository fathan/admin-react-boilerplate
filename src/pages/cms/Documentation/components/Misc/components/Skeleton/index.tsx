import { Stack, Text } from "@chakra-ui/react";

import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscSkeleton = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Varian"
        description={
          <>
            Skeleton menggantikan konten saat data belum siap. Tiga bentuk tersedia: <code>text</code> (default),{" "}
            <code>circle</code>, dan <code>rect</code>.
          </>
        }
        code={`import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";

<BaseSkeleton />                          // text, 3 baris
<BaseSkeleton variant="circle" width={12} />
<BaseSkeleton variant="rect" height={24} />`}
      >
        <Stack gap={5}>
          <div>
            <Text fontSize="xs" color="gray.500" mb={2}>text (default)</Text>
            <BaseSkeleton />
          </div>
          <div>
            <Text fontSize="xs" color="gray.500" mb={2}>circle</Text>
            <BaseSkeleton variant="circle" width={12} />
          </div>
          <div>
            <Text fontSize="xs" color="gray.500" mb={2}>rect</Text>
            <BaseSkeleton variant="rect" height={24} />
          </div>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Jumlah baris"
        description={
          <>
            Untuk varian <code>text</code>, atur jumlah baris dengan <code>lines</code>.
          </>
        }
        code={`<BaseSkeleton lines={1} />
<BaseSkeleton lines={5} />`}
      >
        <Stack gap={5}>
          <BaseSkeleton lines={1} />
          <BaseSkeleton lines={5} />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Contoh: kartu sebelum data siap"
        description="Susun skeleton agar menyerupai bentuk konten yang akan muncul, supaya layout tidak bergeser saat data datang."
        code={`<div className="flex gap-3">
  <BaseSkeleton variant="circle" width={12} />
  <div className="flex-1">
    <BaseSkeleton lines={2} />
  </div>
</div>`}
      >
        <div className="flex gap-3 rounded-lg border border-gray-200 p-4">
          <BaseSkeleton variant="circle" width={12} />
          <div className="flex-1">
            <BaseSkeleton lines={2} />
          </div>
        </div>
      </DocExample>
    </Stack>
  );
};

export default DocMiscSkeleton;
