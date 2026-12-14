import { Stack } from "@chakra-ui/react";
import { ArrowRight, ExternalLink, User } from "lucide-react";

import BaseLink from "@/components/shared/atoms/BaseLink";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocMiscLink = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseLink</code> membungkus link dengan gaya yang konsisten. Isi <code>href</code> dan teks di
            dalamnya.
          </>
        }
        code={`import BaseLink from "@/components/shared/atoms/BaseLink";

<BaseLink href="/dashboard">Ke dashboard</BaseLink>`}
      >
        <BaseLink href="/dashboard">Ke dashboard</BaseLink>
      </DocExample>

      <DocExample
        title="2. Link eksternal"
        description={
          <>
            Atur <code>external</code> untuk membuka link di tab baru dengan <code>rel="noopener noreferrer"</code>.
          </>
        }
        code={`<BaseLink href="https://chakra-ui.com" external>Dokumentasi Chakra UI</BaseLink>`}
      >
        <BaseLink href="https://chakra-ui.com" external>
          Dokumentasi Chakra UI
        </BaseLink>
      </DocExample>

      <DocExample
        title="3. Ikon"
        description={
          <>
            <code>icon</code> menampilkan ikon di kiri atau kanan teks, sesuai <code>iconPosition</code>.
          </>
        }
        code={`<BaseLink href="/profil" icon={<User />} iconPosition="left">Profil</BaseLink>
<BaseLink href="/dashboard" icon={<ArrowRight />} iconPosition="right">Lanjut</BaseLink>`}
      >
        <Stack gap={3}>
          <BaseLink href="/profil" icon={<User />} iconPosition="left">Profil</BaseLink>
          <BaseLink href="/dashboard" icon={<ArrowRight />} iconPosition="right">Lanjut</BaseLink>
          <BaseLink href="https://chakra-ui.com" external icon={<ExternalLink />} iconPosition="right">
            Buka situs
          </BaseLink>
        </Stack>
      </DocExample>

      <DocExample
        title="4. Variant dan ukuran"
        description={
          <>
            <code>variant</code> bisa <code>plain</code> (default) atau <code>underline</code>. <code>size</code>{" "}
            bisa <code>sm</code>, <code>md</code>, atau <code>lg</code>.
          </>
        }
        code={`<BaseLink href="#" variant="plain" size="md">Plain</BaseLink>
<BaseLink href="#" variant="underline" size="sm">Underline kecil</BaseLink>
<BaseLink href="#" variant="underline" size="lg">Underline besar</BaseLink>`}
      >
        <Stack gap={3}>
          <BaseLink href="#" variant="plain" size="md">Plain</BaseLink>
          <BaseLink href="#" variant="underline" size="sm">Underline kecil</BaseLink>
          <BaseLink href="#" variant="underline" size="lg">Underline besar</BaseLink>
        </Stack>
      </DocExample>
    </Stack>
  );
};

export default DocMiscLink;
