import { Stack, Text } from "@chakra-ui/react";

import BaseKbd from "@/components/shared/atoms/BaseKbd";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const SHORTCUTS = [
  { keys: "Ctrl+B", label: "Tebal" },
  { keys: "Ctrl+Shift+Z", label: "Redo" },
  { keys: "Esc", label: "Tutup dialog" },
  { keys: "Ctrl+Plus", label: "Ctrl dan tombol plus" },
];

const DocMiscKbd = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseKbd</code> menampilkan kombinasi tombol. Pisahkan setiap tombol dengan <code>+</code>. Untuk
            tombol plus itu sendiri, tulis <code>Plus</code>.
          </>
        }
        code={`import BaseKbd from "@/components/shared/atoms/BaseKbd";

<BaseKbd keys="Ctrl+B" />
<BaseKbd keys="Esc" />
<BaseKbd keys="Ctrl+Plus" />`}
      >
        <Stack gap={3}>
          {SHORTCUTS.map((shortcut) => (
            <div key={shortcut.keys} className="flex items-center gap-3">
              <BaseKbd keys={shortcut.keys} />
              <Text fontSize="sm">{shortcut.label}</Text>
            </div>
          ))}
        </Stack>
      </DocExample>

      <DocExample
        title="2. Ukuran"
        description={
          <>
            Atur <code>size</code>: <code>sm</code> (default), <code>md</code>, atau <code>lg</code>.
          </>
        }
        code={`<BaseKbd keys="Ctrl+K" size="sm" />
<BaseKbd keys="Ctrl+K" size="md" />
<BaseKbd keys="Ctrl+K" size="lg" />`}
      >
        <div className="flex items-center gap-4">
          <BaseKbd keys="Ctrl+K" size="sm" />
          <BaseKbd keys="Ctrl+K" size="md" />
          <BaseKbd keys="Ctrl+K" size="lg" />
        </div>
      </DocExample>

      <DocExample
        title="3. Dalam kalimat"
        description="Gunakan BaseKbd di dalam teks bantuan atau tooltip agar pengguna tahu jalan pintasnya."
        code={`<p>Tekan <BaseKbd keys="Ctrl+K" /> untuk mencari.</p>`}
      >
        <Text fontSize="sm">
          Tekan <BaseKbd keys="Ctrl+K" /> untuk mencari.
        </Text>
      </DocExample>
    </Stack>
  );
};

export default DocMiscKbd;
